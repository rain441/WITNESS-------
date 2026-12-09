export const TUTORIAL_MODULES = [
  "case-introduction", "investigation", "evidence-archive", "interrogation", "timeline", "deduction-board", "final-accusation"
];

const MODULE_SCREEN = {
  "case-introduction":"opening",
  investigation:"investigation",
  "evidence-archive":"evidence",
  interrogation:"interviews",
  timeline:"timeline",
  "deduction-board":"deduction",
  "final-accusation":"verdict"
};
const STATUSES = new Set(["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "SKIPPED"]);
const PRACTICE_RELATIONS = new Set(["CORROBORATES", "CONTRADICTS", "CONTEXTUALIZES", "EXCLUDES", "INCOMPLETE", "OVERTURNED"]);
const clone = value => JSON.parse(JSON.stringify(value));

export function createTutorialProgress(firstRunEligible = true) {
  return {
    version:1,
    globalStatus:"NOT_STARTED",
    firstRunEligible:Boolean(firstRunEligible),
    autoTriggersEnabled:Boolean(firstRunEligible),
    activeModule:null,
    returnScreen:null,
    modules:Object.fromEntries(TUTORIAL_MODULES.map(id => [id, { status:"NOT_STARTED", stepIndex:0, lastExitReason:"" }])),
    practice:{ status:"NOT_STARTED", relation:"", note:"", feedback:"", attempts:0 }
  };
}

export function normalizeTutorialProgress(value) {
  // Old schema-1 saves have no tutorial field. Make guidance available from Help,
  // but do not interrupt a returning player with a first-run tutorial.
  if (!value || value.version !== 1 || typeof value !== "object") return createTutorialProgress(false);
  const base = createTutorialProgress(false);
  const modules = { ...base.modules };
  if (value.modules && typeof value.modules === "object") {
    for (const id of TUTORIAL_MODULES) {
      const candidate = value.modules[id];
      if (!candidate || typeof candidate !== "object") continue;
      modules[id] = {
        status:STATUSES.has(candidate.status) ? candidate.status : "NOT_STARTED",
        stepIndex:Number.isInteger(candidate.stepIndex) && candidate.stepIndex >= 0 ? Math.min(candidate.stepIndex, 20) : 0,
        lastExitReason:typeof candidate.lastExitReason === "string" ? candidate.lastExitReason.slice(0, 80) : "",
        safeCaseInspected:Boolean(candidate.safeCaseInspected)
      };
    }
  }
  const practice = value.practice && typeof value.practice === "object" ? value.practice : {};
  const practiceStatus = ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"].includes(practice.status) ? practice.status : "NOT_STARTED";
  const result = {
    ...base,
    globalStatus:"NOT_STARTED",
    firstRunEligible:typeof value.firstRunEligible === "boolean" ? value.firstRunEligible : false,
    autoTriggersEnabled:typeof value.autoTriggersEnabled === "boolean" ? value.autoTriggersEnabled : false,
    activeModule:TUTORIAL_MODULES.includes(value.activeModule) ? value.activeModule : null,
    returnScreen:typeof value.returnScreen === "string" && ["help", ...Object.values(MODULE_SCREEN)].includes(value.returnScreen) ? value.returnScreen : null,
    modules,
    practice:{
      status:practiceStatus,
      relation:PRACTICE_RELATIONS.has(practice.relation) ? practice.relation : "",
      note:typeof practice.note === "string" ? practice.note.slice(0, 500) : "",
      feedback:typeof practice.feedback === "string" ? practice.feedback.slice(0, 240) : "",
      attempts:Number.isInteger(practice.attempts) && practice.attempts >= 0 ? Math.min(practice.attempts, 100) : 0
    }
  };
  if (result.activeModule && result.modules[result.activeModule].status === "NOT_STARTED") result.modules[result.activeModule].status = "IN_PROGRESS";
  result.globalStatus = globalStatus(result);
  return result;
}

function globalStatus(progress) {
  const statuses = TUTORIAL_MODULES.map(id => progress.modules[id]?.status || "NOT_STARTED");
  if (statuses.every(status => status === "NOT_STARTED")) return "NOT_STARTED";
  if (statuses.every(status => status === "SKIPPED")) return "SKIPPED";
  if (statuses.every(status => status === "COMPLETED" || status === "SKIPPED")) return "COMPLETED";
  return "IN_PROGRESS";
}

export function createTutorialSystem(data, state) {
  const getProgress = () => normalizeTutorialProgress(state.get().tutorial);
  const moduleById = id => data.modules.find(item => item.id === id);
  const refresh = mutate => state.update(snapshot => {
    snapshot.tutorial = normalizeTutorialProgress(snapshot.tutorial);
    mutate(snapshot.tutorial);
    snapshot.tutorial.globalStatus = globalStatus(snapshot.tutorial);
  }, "TUTORIAL_STATE_UPDATED", {});
  const activate = (id, returnScreen = null) => {
    if (!TUTORIAL_MODULES.includes(id)) return { ok:false, reason:"Unknown tutorial module." };
    const progress = getProgress();
    const moduleState = progress.modules[id];
    const definition = moduleById(id);
    if (!definition) return { ok:false, reason:"Tutorial content is unavailable." };
    refresh(tutorial => {
      tutorial.activeModule = id;
      tutorial.returnScreen = returnScreen;
      if (moduleState.status !== "COMPLETED") tutorial.modules[id].status = "IN_PROGRESS";
      if (moduleState.status === "SKIPPED") tutorial.modules[id].stepIndex = 0;
      if (id === "case-introduction") tutorial.firstRunEligible = false;
    });
    return { ok:true, module:definition };
  };
  const closeActive = reason => {
    const progress = getProgress();
    if (!progress.activeModule) return { ok:false, reason:"No tutorial is open." };
    const id = progress.activeModule;
    const returnScreen = progress.returnScreen;
    refresh(tutorial => {
      const item = tutorial.modules[id];
      if (item.status !== "COMPLETED") item.status = "SKIPPED";
      item.lastExitReason = reason || "CLOSED";
      tutorial.activeModule = null;
      tutorial.returnScreen = null;
      if (id === "case-introduction") tutorial.firstRunEligible = false;
    });
    return { ok:true, returnScreen };
  };

  return {
    snapshot:getProgress,
    moduleForScreen(screen) { return Object.keys(MODULE_SCREEN).find(id => MODULE_SCREEN[id] === screen) || null; },
    screenForModule(id) { return MODULE_SCREEN[id] || "help"; },
    startFirstRun() {
      const progress = getProgress();
      if (!progress.firstRunEligible || progress.modules["case-introduction"].status !== "NOT_STARTED") return { ok:false, reason:"First-run introduction is not available." };
      return activate("case-introduction");
    },
    startModule(id, returnScreen = null) { return activate(id, returnScreen); },
    onScreenEntered(screen) {
      const progress = getProgress();
      if (progress.activeModule && MODULE_SCREEN[progress.activeModule] !== screen) {
        refresh(tutorial => { tutorial.activeModule = null; tutorial.returnScreen = null; });
      }
      const eligible = getProgress();
      const id = this.moduleForScreen(screen);
      if (eligible.autoTriggersEnabled && id && id !== "case-introduction" && eligible.modules[id].status === "NOT_STARTED") return activate(id);
      return { ok:false, reason:"No new tutorial is triggered on this screen." };
    },
    advance() {
      const progress = getProgress();
      const id = progress.activeModule;
      const definition = moduleById(id);
      if (!id || !definition) return { ok:false, reason:"No tutorial is open." };
      const index = progress.modules[id].stepIndex;
      const step = definition.steps[index];
      if (!step) return { ok:false, reason:"This tutorial step is unavailable." };
      if (step.requiredAction === "safe-case-inspection" && !progress.modules[id].safeCaseInspected) {
        return { ok:false, reason:"Inspect the highlighted case-file index to continue." };
      }
      if (step.requiresPractice && progress.practice.status !== "COMPLETED") {
        return { ok:false, reason:"Complete the separate practice exercise to continue." };
      }
      if (index >= definition.steps.length - 1) {
        const returnScreen = progress.returnScreen;
        refresh(tutorial => {
          tutorial.modules[id].status = "COMPLETED";
          tutorial.modules[id].stepIndex = 0;
          tutorial.modules[id].lastExitReason = "COMPLETED";
          tutorial.activeModule = null;
          tutorial.returnScreen = null;
          if (id === "case-introduction") tutorial.firstRunEligible = false;
        });
        return { ok:true, completed:true, returnScreen };
      }
      refresh(tutorial => { tutorial.modules[id].stepIndex += 1; });
      return { ok:true, completed:false };
    },
    back() {
      const progress = getProgress();
      const id = progress.activeModule;
      if (!id || progress.modules[id].stepIndex <= 0) return { ok:false, reason:"This is the first step." };
      refresh(tutorial => { tutorial.modules[id].stepIndex -= 1; });
      return { ok:true };
    },
    close(reason = "CLOSED") { return closeActive(reason); },
    skipAll() {
      refresh(tutorial => {
        for (const id of TUTORIAL_MODULES) {
          tutorial.modules[id].status = "SKIPPED";
          tutorial.modules[id].lastExitReason = "GLOBAL_SKIP";
        }
        tutorial.activeModule = null;
        tutorial.returnScreen = null;
        tutorial.firstRunEligible = false;
        tutorial.autoTriggersEnabled = false;
      });
      return { ok:true };
    },
    recordAction(action) {
      const progress = getProgress();
      const id = progress.activeModule;
      const definition = moduleById(id);
      const step = definition && definition.steps[progress.modules[id].stepIndex];
      if (!step || step.requiredAction !== action) return { ok:false, reason:"This action is not part of the active tutorial step." };
      refresh(tutorial => {
        tutorial.modules[id].safeCaseInspected = true;
        tutorial.modules[id].stepIndex += 1;
      });
      return { ok:true };
    },
    submitPractice(relation, note) {
      const progress = getProgress();
      if (progress.activeModule !== "deduction-board") return { ok:false, reason:"The practice exercise is not active." };
      const safeRelation = PRACTICE_RELATIONS.has(relation) ? relation : "";
      const safeNote = String(note || "").trim().slice(0, 500);
      if (!safeRelation || !safeNote) return { ok:false, reason:"Choose a relation and write a short explanation." };
      const correct = safeRelation === "CORROBORATES";
      refresh(tutorial => {
        tutorial.practice = {
          status:correct ? "COMPLETED" : "IN_PROGRESS",
          relation:safeRelation,
          note:safeNote,
          feedback:correct
            ? "Practice saved in this tutorial only. It does not describe the case or authenticate either note."
            : "Compare the words on the two fictional checklists. Choose the relation that describes how their statements fit together, then limit your note to what they say.",
          attempts:tutorial.practice.attempts + 1
        };
      });
      return correct
        ? { ok:true, completed:true, message:"Practice recorded in the tutorial only. It has not been added to the case board." }
        : { ok:false, completed:false, reason:"The selected relation does not match the narrow wording of these practice notes. Revise and try again." };
    },
    reset() {
      state.update(snapshot => { snapshot.tutorial = createTutorialProgress(true); }, "TUTORIAL_PROGRESS_RESET", {});
      return { ok:true };
    },
    resetCasePreservingProgress() {
      const progress = getProgress();
      state.update(snapshot => { snapshot.tutorial = progress; }, "TUTORIAL_PROGRESS_PRESERVED", {});
    }
  };
}
