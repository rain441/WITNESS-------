const clone = value => JSON.parse(JSON.stringify(value));
const slug = value => String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function appendBounded(list, entry, maximum = 200) {
  list.push(entry);
  if (list.length > maximum) list.splice(0, list.length - maximum);
}

export function createNarrativeSystem(story, state, evidenceData = [], finalActAllowed = () => false) {
  const evidenceById = new Map(evidenceData.map(item => [item.id, item]));
  const isActUnlocked = (act, index, snapshot = state.get()) => {
    if (index === 0) return true;
    const requiredMet = (act.unlockEvidence || []).every(id => snapshot.discoveredEvidence.includes(id));
    const anyGroupsMet = (act.unlockAnyGroups || []).every(group => group.some(id => snapshot.discoveredEvidence.includes(id)));
    return requiredMet && anyGroupsMet && (index < 4 || finalActAllowed());
  };
  const recordChoice = choice => {
    const before = state.get();
    const entry = {
      id: "branch-" + (before.branchHistory.length + 1),
      branchId: String(choice.branchId || "unclassified"),
      trigger: String(choice.trigger || "player action"),
      requiredState: clone(choice.requiredState || {}),
      availableChoices: [...new Set(choice.availableChoices || [choice.choiceId || "record"])],
      choiceId: String(choice.choiceId || "record"),
      resultingStateChanges: clone(choice.resultingStateChanges || {}),
      newlyAvailableContent: [...new Set(choice.newlyAvailableContent || [])],
      permanentlyMissedContent: [...new Set(choice.permanentlyMissedContent || [])],
      endingImpact: choice.endingImpact === true,
      result: String(choice.result || "Recorded; no source or case fact was changed.")
    };
    state.update(snapshot => {
      appendBounded(snapshot.branchHistory, entry);
      appendBounded(snapshot.decisionHistory, {
        sequence: snapshot.decisionHistory.length + 1,
        branchId: entry.branchId,
        choiceId: entry.choiceId,
        result: entry.result,
        endingImpact: entry.endingImpact
      });
    }, "NARRATIVE_BRANCH_RECORDED", { branchId: entry.branchId, choiceId: entry.choiceId, endingImpact: entry.endingImpact });
    return entry;
  };

  return {
    recordChoice,
    availableActs(snapshot = state.get()) {
      return story.acts.map((act, index) => ({
        ...act,
        unlocked: isActUnlocked(act, index, snapshot),
        selected: snapshot.currentAct === act.id
      }));
    },
    selectAct(actId) {
      const act = story.acts.find(item => item.id === actId);
      if (!act) return { ok:false, reason:"Unknown chapter." };
      const index = story.acts.indexOf(act);
      const unlocked = isActUnlocked(act, index, state.get());
      if (!unlocked) return { ok:false, reason:"This chapter remains locked until its referenced records are discovered." };
      state.update(snapshot => { snapshot.currentAct = actId; }, "ACT_REVIEWED", { actId });
      recordChoice({
        branchId:"chapter-review:" + actId,
        trigger:"player selected an unlocked act summary",
        availableChoices:["review-summary", "return-to-investigation"],
        choiceId:"review",
        resultingStateChanges:{ currentAct:actId },
        result:"Chapter focus changed; no evidence or story fact was altered."
      });
      return { ok:true, act };
    },
    markQuestion(characterId, topic) {
      const id = "question:" + characterId + ":" + slug(topic);
      const existing = state.get().openQuestions.find(item => item.id === id);
      if (existing) return { ok:false, reason:"This question is already in the case journal.", question:existing };
      const question = { id, characterId, topic, status:"OPEN", evidenceIds:[], createdFrom:"PLAYER_REVIEW" };
      state.update(snapshot => { appendBounded(snapshot.openQuestions, question); }, "OPEN_QUESTION_RECORDED", { id, characterId, topic });
      recordChoice({
        branchId:"interview:" + characterId + ":" + slug(topic),
        trigger:"player chose to defer a question",
        availableChoices:["ask-topic", "present-reference", "mark-unresolved", "return-to-case"],
        choiceId:"mark-unresolved",
        resultingStateChanges:{ openQuestion:id },
        result:"Question remains open; no dialogue claim or evidence status changed."
      });
      return { ok:true, question };
    },
    linkQuestionEvidence(questionId, evidenceId) {
      const question = state.get().openQuestions.find(item => item.id === questionId);
      if (!question) return { ok:false, reason:"Question not found." };
      if (!evidenceById.has(evidenceId) || !state.get().discoveredEvidence.includes(evidenceId)) {
        return { ok:false, reason:"Only a discovered evidence reference can be attached to an open question." };
      }
      state.update(snapshot => {
        const item = snapshot.openQuestions.find(entry => entry.id === questionId);
        if (!item.evidenceIds.includes(evidenceId)) item.evidenceIds.push(evidenceId);
        item.status = "UNDER REVIEW";
      }, "OPEN_QUESTION_LINKED", { questionId, evidenceId });
      recordChoice({
        branchId:"question-review:" + questionId,
        trigger:"player linked a discovered record to an open question",
        requiredState:{ discoveredEvidence:[evidenceId] },
        availableChoices:["link-record", "return-to-case"],
        choiceId:"attach-evidence",
        resultingStateChanges:{ questionStatus:"UNDER REVIEW", evidenceId },
        result:"The record is linked for review; the question is not automatically resolved."
      });
      return { ok:true };
    },
    routeSummary(snapshot = state.get()) {
      return snapshot.visitedLocations.map((id, index) => ({ sequence:index + 1, locationId:id }));
    }
  };
}
