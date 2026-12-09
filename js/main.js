import { validateDataBundle } from "./utils/validation.js";
import { createStorage } from "./utils/storage.js";
import { createGameState } from "./state/gameState.js";
import { createEvidenceSystem } from "./systems/evidence.js";
import { createInvestigationSystem } from "./systems/investigation.js";
import { createInterrogationSystem } from "./systems/interrogation.js";
import { createTimelineSystem } from "./systems/timeline.js";
import { createDeductionSystem } from "./systems/deduction.js";
import { createEndingSystem } from "./systems/endings.js";
import { createInvestigationConductSystem } from "./systems/investigationConduct.js";
import { createNarrativeSystem } from "./systems/narrative.js";
import { createTutorialSystem } from "./systems/tutorial.js";
import { createAudioSystem } from "./systems/audio.js";
import { sceneArtwork, characterPortrait, boardGraphSvg, endingEmblem } from "./systems/visuals.js";

const app = document.getElementById("app");
const ui = {
  en: {
    investigation:"INVESTIGATION", evidence:"EVIDENCE", interviews:"INTERVIEWS", timeline:"TIMELINE",
    deduction:"DEDUCTION BOARD", verdict:"FINAL REVIEW", save:"SAVE CASE", menu:"MAIN MENU",
    scene:"SCENE", people:"PEOPLE", archive:"CASE FILE", status:"SOURCE STATUS",
    newCase:"NEW INVESTIGATION", continue:"CONTINUE", files:"CASE FILES", settings:"SETTINGS", credits:"CREDITS", help:"FIELD GUIDE",
    enter:"ENTER INVESTIGATION", inspect:"INSPECT", review:"REVIEW AVAILABLE SUMMARY", add:"ADD TO BOARD",
    unknown:"UNKNOWN", discovered:"DISCOVERED", analyzed:"ANALYZED", connected:"CONNECTED",
    select:"Select", all:"All records", mockup:"CASE ARCHIVE — CUMULATIVE CIRCUMSTANTIAL EVIDENCE", startGuide:"START GUIDED INVESTIGATION", skipTutorial:"SKIP TUTORIAL"
  },
  zh: {
    investigation:"调查", evidence:"证据档案", interviews:"人物访谈", timeline:"时间线",
    deduction:"推理板", verdict:"最终复核", save:"保存案件", menu:"主菜单",
    scene:"现场", people:"人物", archive:"案件档案", status:"来源状态",
    newCase:"开始新调查", continue:"继续", files:"案件档案", settings:"设置", credits:"制作信息", help:"调查指南",
    enter:"进入调查", inspect:"检查", review:"查看现有摘要", add:"加入推理板",
    unknown:"未发现", discovered:"已发现", analyzed:"已查看摘要", connected:"已建立关联",
    select:"请选择", all:"全部记录", mockup:"案件档案 — 累积间接证据推理", startGuide:"开始引导调查", skipTutorial:"跳过教程"
  }
};

let data;
let state;
let evidenceSystem;
let investigation;
let interrogation;
let timelineSystem;
let deduction;
let endings;
let conductSystem;
let narrativeSystem;
let tutorialSystem;
let audioSystem;
let selectedEvidence = null;
let activeTimelineFilter = "all";
let activeTimelineEvidence = null;
let activeTimelineEvent = null;
let notice = "";
let loadNotice = "";
let persistEnabled = false;
let lastRenderedScreen = null;
let tutorialResetConfirm = false;
let tutorialPracticeDraft = null;
let tutorialTrigger = null;

const clone = value => JSON.parse(JSON.stringify(value));
const escapeHtml = value => String(value == null ? "" : value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
const text = key => (ui[state && state.get().settings.language === "zh" ? "zh" : "en"][key] || key);
const byId = (list, id) => list.find(item => item.id === id);
const stateLabel = id => {
  const current = state.get();
  return current.connectedEvidence.includes(id) ? text("connected") : current.analyzedEvidence.includes(id) ? text("analyzed") : current.discoveredEvidence.includes(id) ? text("discovered") : text("unknown");
};
const characterName = id => (byId(data.characters, id) || {}).name || id;
const evidenceName = id => (byId(data.evidence, id) || {}).name || id;
const eventName = id => {
  const event = byId(data.timeline.events, id);
  return event ? event.id + " · " + event.designTime + " · " + event.location : id;
};
const statusClass = value => /PENDING|UNVERIFIED|ABSENT|NOT PROVIDED|COMPROMISED|BLOCKED|CONDITIONAL|ONLY|REVIEW/i.test(String(value)) ? "pending" : "neutral";
const showNotice = message => { notice = message; render(); window.setTimeout(() => { if (notice === message) { notice = ""; render(); } }, 3800); };
const href = (screen, label, active) => "<button class='nav-button" + (active === screen ? " is-active" : "") + "' data-action='screen' data-screen='" + screen + "'>" + label + "</button>";

async function loadData() {
  const paths = [
    "data/game/config.json","data/game/characters.json","data/game/locations.json","data/game/evidence.json",
    "data/game/timeline.json","data/game/dialogues.json","data/game/endings.json","data/game/story.json","data/game/tutorials.json"
  ];
  const values = await Promise.all(paths.map(async path => {
    const response = await fetch(path, { cache:"no-store" });
    if (!response.ok) throw new Error("Could not load " + path + " (" + response.status + ")");
    return response.json();
  }));
  return { config:values[0], characters:values[1], locations:values[2], evidence:values[3], timeline:values[4], dialogues:values[5], endings:values[6], story:values[7], tutorials:values[8] };
}

function renderMenu() {
  const snapshot = state.get();
  const continueButton = state.hasSave()
    ? "<button class='button' data-action='continue'>" + text("continue") + "</button>"
    : "<button class='button button-quiet' disabled aria-disabled='true'>" + text("continue") + " — no save</button>";
  return "<main id='main-content' class='menu-screen'><section class='menu-copy'><p class='eyebrow'>BLACKWOOD CITY · MASSACHUSETTS</p><h1>THE LAST<br>WITNESS</h1><p class='display-title'>EVERYONE HAS A SECRET. SOMEONE HAS A PLAN.</p><p class='muted'>An interactive investigation prototype. The case record remains subject to source verification.</p><p class='small muted'>Atmospheric background illustration. Not an evidence image.</p></section><aside class='menu-panel'><p class='eyebrow'>BLACKWOOD CASE / 01</p><div class='menu-actions'><button class='button button-primary' data-action='new'>" + text("newCase") + "</button>" + continueButton + "<button class='button' data-action='screen' data-screen='help'>" + text("help") + "</button><button class='button' data-action='screen' data-screen='case-files'>" + text("files") + "</button><button class='button' data-action='screen' data-screen='settings'>" + text("settings") + "</button><button class='button' data-action='screen' data-screen='credits'>" + text("credits") + "</button></div><div class='divider'></div><p class='small muted'>A restrained, evidence-first crime investigation. No original case evidence is bundled.</p></aside></main>";
}

function renderOpening() {
  const tutorial = tutorialSystem.snapshot();
  const intro = data.tutorials.modules.find(item => item.id === "case-introduction");
  let controls = "";
  if (tutorial.activeModule === "case-introduction") {
    const index = tutorial.modules["case-introduction"].stepIndex;
    const step = intro.steps[index];
    controls = "<section class='tutorial-intro panel' role='region' aria-labelledby='tutorial-intro-heading'><p class='eyebrow'>FIELD NOTE 01 · " + (index + 1) + " / " + intro.steps.length + "</p><h2 id='tutorial-intro-heading' tabindex='-1'>" + escapeHtml(intro.title[state.get().settings.language] || intro.title.en) + "</h2><p id='tutorial-step-description'>" + escapeHtml(step.text[state.get().settings.language] || step.text.en) + "</p><div class='button-row'><button class='button' data-action='tutorial-back' " + (index === 0 ? "disabled" : "") + ">" + (state.get().settings.language === "zh" ? "上一步" : "BACK") + "</button>" + (index === intro.steps.length - 1 ? "<button class='button button-primary' data-action='tutorial-begin'>" + (state.get().settings.language === "zh" ? "进入调查" : "BEGIN INVESTIGATION") + "</button>" : "<button class='button button-primary' data-action='tutorial-next'>" + (state.get().settings.language === "zh" ? "下一步" : "NEXT") + "</button>") + "<button class='text-button' data-action='tutorial-close'>" + (state.get().settings.language === "zh" ? "关闭引导" : "CLOSE GUIDE") + "</button></div></section>";
  } else if (tutorial.firstRunEligible) {
    controls = "<section class='panel'><p class='eyebrow'>BEFORE THE FILE OPENS</p><h2>Review the case. Keep your own judgment.</h2><p>Dr. Elias Voss is dead. PROJECT ECHO data is missing. Noah Reed is the primary suspect. A short field guide can explain the tools as you encounter them.</p><div class='button-row'><button class='button button-primary' data-action='tutorial-start'>" + text("startGuide") + "</button><button class='button button-quiet' data-action='tutorial-skip-all'>" + text("skipTutorial") + "</button></div><button class='text-button' data-action='screen' data-screen='menu'>RETURN TO MAIN MENU</button></section>";
  } else {
    controls = "<div class='panel'><p>Dr. Elias Voss is dead. PROJECT ECHO data is missing. Noah Reed was found at the scene and is the primary suspect.</p><button class='button button-primary' data-action='begin'>" + text("enter") + "</button> <button class='button button-quiet' data-action='screen' data-screen='menu'>" + text("menu") + "</button></div>";
  }
  return "<main id='main-content' class='cinematic-screen'><section class='cinematic-copy'><p class='eyebrow'>BLACKWOOD CITY · MASSACHUSETTS</p><h1>THE LAST WITNESS</h1><p class='display-title'>EVERYONE HAS A SECRET. SOMEONE HAS A PLAN.</p><p class='mockup-banner'>" + text("mockup") + "</p><p class='muted'>The next view uses a schematic atmosphere only. No generated image is presented as case evidence.</p>" + controls + "</section></main>";
}

function renderTopBar() {
  const snapshot = state.get();
  return "<header class='masthead'><div class='masthead-brand'><span class='brand-mark' aria-hidden='true'>W</span><span class='brand-title'>THE LAST WITNESS</span></div><div class='masthead-meta'><span class='mono'>BLACKWOOD CASE / 01</span><span class='status-label pending'>SOURCE REVIEW OPEN</span></div></header>";
}

function guideText(value) {
  const language = state.get().settings.language === "zh" ? "zh" : "en";
  return value && (value[language] || value.en) || "";
}

function renderTutorialPanel() {
  const progress = tutorialSystem.snapshot();
  const module = data.tutorials.modules.find(item => item.id === progress.activeModule);
  if (!module || module.id === "case-introduction") return "";
  const moduleProgress = progress.modules[module.id];
  const index = moduleProgress.stepIndex;
  const step = module.steps[index];
  if (!step) return "";
  const isLast = index === module.steps.length - 1;
  const practice = data.tutorials.practice;
  const practiceState = progress.practice;
  const draft = tutorialPracticeDraft || practiceState;
  const practiceHtml = module.id === "deduction-board" && step.requiresPractice
    ? "<section class='tutorial-practice' aria-label='" + escapeHtml(practice.label) + "'><p class='eyebrow'>" + escapeHtml(practice.label) + "</p>" + practice.records.map(record => "<article class='practice-record' aria-label='" + escapeHtml(practice.label + ": " + record.id) + "'><span class='evidence-id'>" + escapeHtml(record.id) + "</span><p>" + escapeHtml(guideText(record.text)) + "</p></article>").join("") + "<p>" + escapeHtml(guideText(practice.instruction)) + "</p><form data-form='tutorial-practice'><fieldset><legend>" + (state.get().settings.language === "zh" ? "关系" : "Relation") + "</legend><div class='practice-relations'>" + deduction.relations.map(relation => "<label><input type='radio' name='relation' value='" + relation + "'" + (draft.relation === relation ? " checked" : "") + "><span>" + relation + "</span></label>").join("") + "</div></fieldset><label class='input-row' for='tutorial-practice-note'>" + (state.get().settings.language === "zh" ? "你的解释" : "Your explanation") + "</label><textarea class='text-control' id='tutorial-practice-note' name='note' maxlength='500' required>" + escapeHtml(draft.note || "") + "</textarea><button class='button button-primary'>" + (state.get().settings.language === "zh" ? "提交练习" : "SUBMIT PRACTICE") + "</button></form><p class='small tutorial-feedback' role='status'>" + escapeHtml(practiceState.feedback || "") + "</p></section>"
    : "";
  const nextDisabled = (step.requiresPractice && practiceState.status !== "COMPLETED") || (step.requiredAction === "safe-case-inspection" && !moduleProgress.safeCaseInspected);
  const language = state.get().settings.language;
  const closeAriaLabel = language === "zh" ? "关闭当前引导" : "Close tutorial";
  const buttons = "<div class='tutorial-actions'><button class='button' data-action='tutorial-back' " + (index === 0 ? "disabled" : "") + ">" + (language === "zh" ? "上一步" : "BACK") + "</button><button class='button button-primary' data-action='tutorial-next' " + (nextDisabled ? "disabled aria-disabled='true'" : "") + ">" + (isLast ? (language === "zh" ? "完成引导" : "COMPLETE GUIDE") : (language === "zh" ? "下一步" : "NEXT STEP")) + "</button><button class='text-button' data-action='tutorial-skip'>" + (language === "zh" ? "跳过本段" : "SKIP THIS GUIDE") + "</button><button class='text-button' data-action='tutorial-close' aria-label='" + closeAriaLabel + "'>" + (language === "zh" ? "关闭" : "CLOSE") + "</button></div>";
  return "<section class='tutorial-note' role='region' aria-labelledby='tutorial-heading'><div class='tutorial-note-head'><p class='eyebrow'>FIELD NOTE · " + String(index + 1).padStart(2, "0") + " / " + String(module.steps.length).padStart(2, "0") + "</p><span class='status-label neutral'>" + escapeHtml(moduleProgress.status.replaceAll("_", " ")) + "</span></div><h2 id='tutorial-heading' tabindex='-1'>" + escapeHtml(guideText(module.title)) + "</h2><p id='tutorial-step-description'>" + escapeHtml(guideText(step.text)) + "</p>" + practiceHtml + buttons + "</section>";
}

function renderHelp() {
  const progress = tutorialSystem.snapshot();
  const cards = data.tutorials.modules.map(module => {
    const moduleProgress = progress.modules[module.id];
    const label = moduleProgress.status.replaceAll("_", " ");
    return "<article class='guide-module'><div><p class='eyebrow'>" + escapeHtml(module.id.toUpperCase()) + "</p><h3>" + escapeHtml(guideText(module.title)) + "</h3><p class='muted'>" + escapeHtml(guideText(module.summary)) + "</p></div><span class='status-label " + (moduleProgress.status === "COMPLETED" ? "blue" : "neutral") + "'>" + escapeHtml(label) + "</span><button class='button' data-action='guide-replay' data-id='" + module.id + "'>" + (state.get().settings.language === "zh" ? "重新学习" : "REPLAY GUIDE") + "</button></article>";
  }).join("");
  const body = "<div class='screen-heading'><div><p class='eyebrow'>FIELD GUIDE</p><h2>" + (state.get().settings.language === "zh" ? "调查操作手册" : "How to work the case file") + "</h2><p class='muted'>" + (state.get().settings.language === "zh" ? "只说明操作与证据概念，不提供隐藏线索或案件答案。" : "Controls and evidence concepts only. This guide contains no hidden clues or case answers.") + "</p></div><span class='status-label neutral'>" + escapeHtml(progress.globalStatus.replaceAll("_", " ")) + "</span></div><section class='guide-grid'>" + cards + "</section><section class='panel'><p class='eyebrow'>" + (state.get().settings.language === "zh" ? "操作" : "CONTROLS") + "</p><p>" + escapeHtml(guideText(data.tutorials.controls)) + "</p><p class='small muted'>" + (state.get().settings.language === "zh" ? "你可以随时关闭教程；关闭不会离开案件或清除进度。" : "Close a field note at any time. It will not leave the case or erase progress.") + "</p></section>";
  return renderGameFrame(body, "help");
}

function renderFooterNav(active) {
  const items = [["investigation",text("investigation")],["evidence",text("evidence")],["interviews",text("interviews")],["timeline",text("timeline")],["deduction",text("deduction")],["verdict",text("verdict")]];
  return "<nav class='bottom-nav' aria-label='Case tools'>" + items.map(item => "<button data-action='screen' data-screen='" + item[0] + "'" + (active === item[0] ? " aria-current='page'" : "") + ">" + item[1] + "</button>").join("") + "<button data-action='screen' data-screen='help'>" + text("help") + "</button><button data-action='save'>" + text("save") + "</button><button data-action='screen' data-screen='menu'>" + text("menu") + "</button></nav>";
}

function renderLocationRail() {
  const current = state.get().currentLocation;
  const label = state.get().settings.language === "zh" ? "调查地点" : "Locations";
  return "<aside class='location-rail' aria-label='" + label + "'><p class='eyebrow'>LOCATIONS</p><ul class='location-list'>" + data.locations.map(location => "<li><button class='nav-button" + (location.id === current ? " is-active" : "") + "' data-action='location' data-id='" + location.id + "'>" + escapeHtml(location.name) + "</button></li>").join("") + "</ul></aside>";
}

function renderCaseRail() {
  const snapshot = state.get();
  const label = snapshot.settings.language === "zh" ? "当前案卷" : "Current case file";
  const latest = snapshot.discoveredEvidence.slice(-4).reverse();
  const latestHtml = latest.length ? latest.map(id => "<li class='record-row'><div><span class='evidence-id'>" + id + "</span><p class='small'>" + escapeHtml(evidenceName(id)) + "</p></div><span class='status-label neutral'>" + escapeHtml(stateLabel(id)) + "</span></li>").join("") : "<p class='small muted'>No records examined yet.</p>";
  return "<aside class='case-rail' aria-label='" + label + "'><div class='case-rail-inner'><section><p class='eyebrow'>CURRENT FILE</p><p class='display-title'>THE VOSS CASE</p><p class='small muted'>Investigation record · source status remains separate from player inference.</p><p><span class='status-label pending'>DIG-004 UNVERIFIED</span></p></section><section><p class='eyebrow'>RECENTLY DISCOVERED</p><ul class='plain-list'>" + latestHtml + "</ul></section><section><p class='eyebrow'>OPEN REVIEW ITEMS</p><p class='small muted'>RISK-01 through RISK-05 remain open. Approval decisions do not authenticate source material.</p><button class='text-button' data-action='screen' data-screen='case-files'>Open case file</button></section></div></aside>";
}

function renderGameFrame(content, active) {
  const locationName = (byId(data.locations, state.get().currentLocation) || {}).name || "Blackwood City";
  return "<div class='shell'>" + renderTopBar() + "<div class='masthead-meta' style='padding:8px clamp(18px,4vw,58px);border-bottom:1px solid var(--line)'><span class='mono'>" + escapeHtml(locationName) + "</span><span class='mono muted'>2025-10-17 · DESIGN CHRONOLOGY / RECORDS UNVERIFIED</span></div><div class='game-frame'>" + renderLocationRail() + "<main id='main-content' class='stage'>" + renderTutorialPanel() + content + "</main>" + renderCaseRail() + "</div>" + renderFooterNav(active) + "</div>";
}

function renderInvestigation() {
  const location = byId(data.locations, state.get().currentLocation) || data.locations[0];
  const snapshot = state.get();
  const discovered = snapshot.discoveredEvidence;
  const hotspots = location.hotspots.map(hotspot => {
    const ids = hotspot.evidence;
    const already = ids.length && ids.every(id => discovered.includes(id));
    return "<li><button class='button" + (already ? " button-quiet" : "") + "' data-action='inspect' data-location='" + location.id + "' data-id='" + hotspot.id + "'><span class='mono'>" + text("inspect") + "</span> · " + escapeHtml(hotspot.label) + (ids.length ? " <span class='muted'>[" + ids.join(", ") + "]</span>" : "") + "</button></li>";
  }).join("");
  const endingReview = endings.evaluate();
  const theoryComplete = Boolean(endingReview.theoryComplete);
  const acts = narrativeSystem.availableActs(snapshot);
  const selectedAct = acts.find(act => act.id === snapshot.currentAct && act.unlocked) || acts.find(act => act.unlocked) || acts[0];
  const actControls = acts.map(act => "<button class='button" + (selectedAct && selectedAct.id === act.id ? " button-primary" : "") + "' data-action='act' data-id='" + act.id + "' " + (act.unlocked ? "" : "disabled aria-disabled='true'") + ">" + escapeHtml(act.title) + (act.unlocked ? "" : " · LOCKED") + "</button>").join("");
  const chapterMarkup = selectedAct && selectedAct.unlocked
    ? "<article class='timeline-event'><div><span class='evidence-id'>" + escapeHtml(selectedAct.id.toUpperCase()) + "</span></div><div><h3>" + escapeHtml(selectedAct.title) + "</h3><p>" + escapeHtml(selectedAct.summary) + "</p><p class='small muted'>Open question: " + escapeHtml(selectedAct.question) + "</p><p class='small muted'>This chapter summary is source-derived narrative draft, not an authenticated event record.</p></div></article>"
    : "<p class='no-results'>No chapter summary is currently available.</p>";
  const route = narrativeSystem.routeSummary(snapshot);
  const routeMarkup = route.length ? route.map(item => escapeHtml(item.sequence + ". " + ((byId(data.locations, item.locationId) || {}).name || item.locationId))).join(" → ") : "No locations visited yet.";
  const reveal = theoryComplete ? "<section class='risk-banner'><p class='eyebrow'>" + escapeHtml(data.story.finalReveal.status) + "</p><h3>Case theory assembled</h3><ul class='plain-list'>" + data.story.finalReveal.facts.map(item => "<li>" + escapeHtml(item) + "</li>").join("") + "</ul><p class='small muted'>This is the approved story design’s inference. It is separate from authentication, chain of custody, and admissibility.</p></section>" : "";
  const body = "<div class='screen-heading'><div><p class='eyebrow'>CRIME SCENE INVESTIGATION</p><h2>" + escapeHtml(location.name) + "</h2><p class='muted'>" + escapeHtml(location.description) + "</p></div><span class='status-label pending'>SCHEMATIC SCENE / NO ORIGINAL EVIDENCE IMAGE</span></div><div class='scene-stage scene-illustrated'>" + sceneArtwork(location.id) + "<div class='scene-caption'><p class='eyebrow'>" + escapeHtml(location.group) + "</p><h2>" + escapeHtml(location.name) + "</h2><p>" + escapeHtml(location.description) + "</p></div></div><div class='panel'><p class='eyebrow'>AVAILABLE INSPECTION POINTS</p><ul class='hotspot-list'>" + hotspots + "</ul></div><div class='callout'><strong>Inspection is a record action.</strong> It does not authorize moving, opening, or altering a physical item.</div><section class='panel'><p class='eyebrow'>CASE NARRATIVE / SOURCE-DERIVED ADAPTATION</p><p class='small muted'>Narrative text is an adaptation pending review, not a quotation or authenticated case record.</p><div class='button-stack' aria-label='Available chapter summaries'>" + actControls + "</div><div class='timeline-list'>" + chapterMarkup + "</div><p class='small muted'>Investigation route so far: " + routeMarkup + ". Previously visited locations remain accessible; no optional location is permanently missed.</p>" + reveal + "</section>";
  return renderGameFrame(body, "investigation");
}

function renderEvidence() {
  const snapshot = state.get();
  const known = selectedEvidence && byId(data.evidence, selectedEvidence);
  const list = data.evidence.filter(item => snapshot.discoveredEvidence.includes(item.id)).map(item => {
    const status = stateLabel(item.id);
    const roleBadge = item.evidenceRole ? " · " + item.evidenceRole : "";
    return "<button class='record-row nav-button' data-action='select-evidence' data-id='" + item.id + "' aria-pressed='" + (selectedEvidence === item.id) + "'><div><span class='evidence-id'>" + item.id + escapeHtml(roleBadge) + "</span><h3>" + escapeHtml(item.name) + "</h3><p class='small muted'>" + escapeHtml(item.category) + "</p></div><span class='status-label " + (status === text("unknown") ? "neutral" : "blue") + "'>" + escapeHtml(status) + "</span></button>";
  }).join("");
  let detail = "<div class='no-results'>Select a registry entry. Undiscovered records cannot be added to the deduction board.</div>";
  if (known) {
    const status = stateLabel(known.id);
    const timeFields = known.timeFields ? "<div class='risk-banner'><p><strong>DIG-004 time fields</strong></p><dl class='field-grid'><div class='field'><dt>Original Terminal Time</dt><dd>Not supplied</dd></div><div class='field'><dt>Server Event Time</dt><dd>Not supplied</dd></div><div class='field'><dt>Time Zone</dt><dd>Not supplied</dd></div><div class='field'><dt>Authentication Status</dt><dd>UNVERIFIED</dd></div><div class='field'><dt>Design reference only</dt><dd>22:06</dd></div></dl><p class='small'>The design reference is not displayed as an authenticated server time.</p></div>" : "";
    const risk = known.risks && known.risks.length ? "<p><span class='status-label pending'>" + known.risks.join(" · ") + "</span></p>" : "";
    const timelineReview = known.events && known.events.length ? "<button class='button' data-action='timeline-evidence' data-id='" + known.id + "'>COMPARE RELATED TIMELINE EVENTS</button>" : "";
    detail = "<article><p class='evidence-id'>" + known.id + " / " + escapeHtml(known.category) + (known.evidenceRole ? " · " + escapeHtml(known.evidenceRole) : "") + "</p><h2>" + escapeHtml(known.name) + "</h2><p class='mockup-banner'>" + text("mockup") + "</p><div class='divider'></div><dl class='field-grid'><div class='field'><dt>Discovery state</dt><dd>" + escapeHtml(status) + "</dd></div><div class='field'><dt>Discovery location reference</dt><dd>" + escapeHtml(known.discoveryLocations.join(", ") || "Not specified in source") + "</dd></div><div class='field'><dt>Discovery condition</dt><dd>" + escapeHtml(known.discoveryCondition) + "</dd></div><div class='field'><dt>Discovery method</dt><dd>" + escapeHtml(known.discoveryMethod) + "</dd></div><div class='field'><dt>Original source</dt><dd>" + escapeHtml(known.originalSource) + "</dd></div><div class='field'><dt>Reliability</dt><dd>" + escapeHtml(known.reliability) + "</dd></div><div class='field'><dt>Source authenticity</dt><dd>" + escapeHtml(known.authenticityStatus) + "</dd></div><div class='field'><dt>Integrity</dt><dd>" + escapeHtml(known.integrityStatus) + "</dd></div><div class='field'><dt>Chain of custody</dt><dd>" + escapeHtml(known.chainOfCustodyStatus) + "</dd></div><div class='field'><dt>Legal use</dt><dd>" + escapeHtml(known.legalStatus) + "</dd></div><div class='field'><dt>Related characters</dt><dd>" + known.relatedCharacters.map(id => escapeHtml(characterName(id))).join(", ") + "</dd></div><div class='field'><dt>Related timeline events</dt><dd>" + known.events.join(", ") + "</dd></div><div class='field'><dt>Related statements</dt><dd>" + (known.relatedStatements.join(", ") || "No statement ID specified") + "</dd></div></dl><section class='panel'><h3>Source description</h3><p>" + escapeHtml(known.sourceDescription) + "</p><p class='small muted'>This is a source-limited design summary. It is not a reproduction of the original item, log, recording, transcript, or report.</p></section><section class='panel'><h3>What it may support</h3><p>" + escapeHtml(known.supportingInterpretation) + "</p><h3>Alternative interpretation</h3><p>" + escapeHtml(known.alternativeInterpretation) + "</p><h3>What it cannot establish</h3><p>" + escapeHtml(known.limitations) + "</p></section>" + risk + timeFields + "<div class='button-row'>" + (status === "UNKNOWN" ? "<button class='button button-quiet' disabled>Not discovered</button>" : "<button class='button button-primary' data-action='analyze' data-id='" + known.id + "'>" + (snapshot.analyzedEvidence.includes(known.id) ? "SUMMARY REVIEWED" : text("review")) + "</button><button class='button' data-action='node-evidence' data-id='" + known.id + "'>" + text("add") + "</button>") + "</div></article>";
    if (timelineReview) detail = detail.replace("<div class='button-row'>", timelineReview + "<div class='button-row'>");
  }
  const body = "<div class='screen-heading'><div><p class='eyebrow'>EVIDENCE ARCHIVE</p><h2>Case file</h2><p class='muted'>Discovery, authenticity, integrity, custody, and legal use are separate fields.</p></div><span class='status-label blue'>PHASE 08A ARCHIVE ACTIVE</span></div><p class='mockup-banner'>" + text("mockup") + "</p><div class='content-grid'><section class='scroll-list' aria-label='Evidence registry'>" + (list || "<p class='no-results'>No evidence references discovered. Inspect a location to add a record to this archive.</p>") + "</section><section class='evidence-detail'>" + detail + "</section></div>";
  return renderGameFrame(body, "evidence");
}

function renderInterviews() {
  const snapshot = state.get();
  const person = byId(interrogation.characters, snapshot.currentCharacter) || interrogation.characters[0];
  const topicDetails = interrogation.topicDetails ? interrogation.topicDetails(person.id) : interrogation.topics(person.id).map(topic => ({ topic, stage:"", nodeId:"", choices:[], locked:false, missingEvidence:[], missingTopics:[] }));
  const personTopics = topicDetails.map(item => item.topic);
  const topics = topicDetails.map(item => {
    const meta = [item.nodeId, item.stage].filter(Boolean).join(" · ");
    const lockNote = item.locked
      ? "<p class='small muted'>Requires: " + escapeHtml([...item.missingTopics, ...item.missingEvidence].join(", ")) + "</p>"
      : "";
    return "<div class='decision-row'><div>" + (meta ? "<p class='small muted'>" + escapeHtml(meta) + "</p>" : "") + "<button class='button' data-action='ask' data-character='" + person.id + "' data-topic='" + escapeHtml(item.topic) + "'" + (item.locked ? " disabled aria-disabled='true'" : "") + ">ASK · " + escapeHtml(item.topic) + "</button>" + lockNote + "</div><button class='text-button' data-action='mark-question' data-character='" + person.id + "' data-topic='" + escapeHtml(item.topic) + "'>MARK UNRESOLVED</button></div>";
  }).join("");
  const evidenceChoices = data.evidence.filter(item => snapshot.discoveredEvidence.includes(item.id));
  const history = snapshot.dialogueHistory.filter(item => item.characterId === person.id).slice(-8).reverse();
  const historyHtml = history.length ? history.map(item => "<li class='record-row'><div><span class='mono'>" + escapeHtml(item.topic || (item.evidenceId + " · " + evidenceName(item.evidenceId))) + " · AUTHORIAL DRAFT</span><p>" + escapeHtml(item.response || "No draft response recorded.") + "</p><p class='small muted'>Branch: " + escapeHtml(item.branchId || "legacy") + " · Choice: " + escapeHtml(item.choiceId || item.type) + (item.evidenceIds && item.evidenceIds.length ? " · Referenced: " + escapeHtml(item.evidenceIds.join(", ")) : "") + "</p>" + (item.reactionStatus ? "<p class='small muted'>" + escapeHtml(item.reactionStatus) + (item.exposedContradictions && item.exposedContradictions.length ? " · Edges: " + escapeHtml(item.exposedContradictions.join(", ")) : "") + "</p>" : "") + "<p class='small muted'>Not a transcript or approved quotation.</p></div></li>").join("") : "<li class='muted'>No interview entries yet.</li>";
  const latest = history[0];
  const latestDetail = latest ? topicDetails.find(item => item.topic === latest.topic) : null;
  const followUpHtml = latestDetail && latestDetail.choices && latestDetail.choices.length
    ? "<div class='button-row'>" + latestDetail.choices.map(choice => "<button class='button' data-action='interview-choice' data-character='" + person.id + "' data-topic='" + escapeHtml(latestDetail.topic) + "' data-choice='" + escapeHtml(choice.id) + "'>" + escapeHtml(choice.label) + "</button>").join("") + "</div>"
    : "";
  const currentResponse = latest ? "<span class='status-label blue'>" + escapeHtml(latestDetail && latestDetail.stage ? latestDetail.stage : "INTERVIEW RECORD") + "</span>" + (latest.reactionStatus && latest.exposedContradictions && latest.exposedContradictions.length ? "<p class='small muted'>Contradiction on board linked (" + latest.exposedContradictions.length + ").</p>" : "") + "<p>" + escapeHtml(latest.response) + "</p>" + followUpHtml : "Select a topic or present a reference. Demeanor and psychological assessment are not truth detectors.";
  const conduct = snapshot.conduct;
  const offRecordAction = person.id === "noah" ? "<div class='callout warn'><p><strong>Off-record contact</strong></p><p class='small'>This records a player conduct action, not a formal interview or evidence event.</p>" + (conduct.offRecordNoahContact ? "<p class='small'>Contact recorded without a formal transcript.</p>" + (conduct.offRecordAccountAccepted ? "<button class='button button-quiet' data-action='conduct' data-conduct='reject-off-record-account'>WITHDRAW RELIANCE ON THIS ACCOUNT</button>" : "<button class='button button-danger' data-action='conduct' data-conduct='accept-off-record-account'>ACCEPT NOAH’S UNRECORDED ACCOUNT</button>") : "<button class='button button-danger' data-action='conduct' data-conduct='off-record-noah-contact'>CONTACT NOAH OFF THE RECORD</button>") + "</div>" : "";
  const openQuestions = snapshot.openQuestions.filter(item => item.characterId === person.id && item.status !== "RESOLVED");
  const questionHtml = openQuestions.length ? openQuestions.map(item => "<article class='record-row'><div><strong>" + escapeHtml(item.topic) + "</strong><p class='small muted'>" + escapeHtml(item.status) + " · linked records: " + escapeHtml(item.evidenceIds.join(", ") || "none") + "</p>" + (evidenceChoices.length ? "<form class='button-row' data-form='resolve-question'><input type='hidden' name='questionId' value='" + escapeHtml(item.id) + "'><label class='sr-only' for='question-evidence-" + escapeHtml(item.id) + "'>Evidence to compare</label><select class='select-control' id='question-evidence-" + escapeHtml(item.id) + "' name='evidenceId'>" + evidenceChoices.map(evidence => "<option value='" + evidence.id + "'>" + evidence.id + " — " + escapeHtml(evidence.name) + "</option>").join("") + "</select><button class='text-button'>LINK FOR REVIEW</button></form>" : "") + "</div></article>").join("") : "<p class='small muted'>No open questions recorded for this interview.</p>";
  const topicOptions = "<option value=''>General evidence reference</option>" + personTopics.map(topic => "<option value='" + escapeHtml(topic) + "'>" + escapeHtml(topic) + "</option>").join("");
  const profile = person.profile;
  const body = "<div class='screen-heading'><div><p class='eyebrow'>INTERVIEW ROOM</p><h2>Case interviews</h2><p class='muted'>Responses reflect discovered references and investigation history. Every line remains an authorial draft, not an approved quotation or source transcript.</p></div><span class='status-label pending'>DIALOGUE REVIEW REQUIRED</span></div><div class='person-strip'>" + interrogation.characters.map(character => "<button class='button" + (person.id === character.id ? " button-primary" : "") + "' data-action='character' data-id='" + character.id + "'>" + escapeHtml(character.name) + "</button>").join("") + "</div><div class='content-grid panel'><section><div class='portrait-header'>" + characterPortrait(person.id) + "<div><p class='eyebrow'>" + escapeHtml(person.role) + "</p><h2>" + escapeHtml(person.name) + "</h2></div></div><div class='panel'><p><strong>Public case profile</strong></p><p>" + escapeHtml(profile.publicIdentity) + "</p><p class='small muted'>Education: " + escapeHtml(profile.education) + "</p><p class='small muted'>Known manner: " + escapeHtml(profile.personality) + "</p><p class='small muted'>" + escapeHtml(profile.sourceStatus) + "</p></div><p class='muted'>" + escapeHtml(data.dialogues.characters[person.id].opening) + "</p><div class='button-stack'>" + topics + "</div><form class='panel' data-form='present-evidence'><input type='hidden' name='characterId' value='" + person.id + "'><div class='input-row'><label for='present-evidence'>Evidence reference</label><select class='select-control' id='present-evidence' name='evidenceId'>" + evidenceChoices.map(item => "<option value='" + item.id + "'>" + item.id + " — " + escapeHtml(item.name) + "</option>").join("") + "</select></div><div class='input-row'><label for='present-context'>Question context</label><select class='select-control' id='present-context' name='topic'>" + topicOptions + "</select></div><button class='button button-primary' " + (evidenceChoices.length ? "" : "disabled") + ">PRESENT REFERENCE</button></form>" + offRecordAction + "<div id='interview-response' class='callout' role='status'>" + currentResponse + "</div></section><section><p class='eyebrow'>INTERACTION HISTORY</p><ul class='plain-list'>" + historyHtml + "</ul><div class='panel'><p class='eyebrow'>OPEN QUESTIONS</p>" + questionHtml + "</div><div class='callout warn'><strong>Voss archival only.</strong> The deceased director has no live interview screen.</div></section></div>";
  return renderGameFrame(body, "interviews");
}

function renderTimeline() {
  const snapshot = state.get();
  const visibleEvents = timelineSystem.visibleEvents(snapshot);
  let filterEvents = activeTimelineFilter === "all" ? visibleEvents : timelineSystem.byCharacter(activeTimelineFilter, snapshot);
  if (activeTimelineEvidence) filterEvents = filterEvents.filter(event => event.relatedEvidence.includes(activeTimelineEvidence));
  if (activeTimelineEvent) filterEvents = filterEvents.filter(event => event.id === activeTimelineEvent);
  const fields = timelineSystem.dig004Fields();
  const board = deduction.snapshot();
  const eventHtml = filterEvents.map(event => {
    const alreadyOnBoard = board.nodes.some(node => node.type === "timeline" && node.ref === event.id);
    return "<article class='timeline-event'><div><span class='timecode'>" + escapeHtml(event.date) + "</span><br><span class='timecode'>" + escapeHtml(event.designTime) + "</span><p class='status-label " + statusClass(event.recordStatus) + "'>LOGIC REVIEW: " + escapeHtml(event.recordStatus) + "</p><p class='small muted'>" + escapeHtml(event.timePrecision) + "</p><p class='small muted'>Time zone: " + escapeHtml(event.timezone) + "</p></div><div><h3>" + escapeHtml(event.id) + " · " + escapeHtml(event.location) + "</h3><p>" + escapeHtml(event.summary) + "</p><p class='small muted'>People: " + event.characters.map(id => escapeHtml(characterName(id))).join(", ") + "</p><p class='small'>Time source: " + escapeHtml(event.timeSource) + "</p><p class='small muted'>What others know: " + escapeHtml(event.whatOtherCharactersKnow) + "</p><p class='small muted'>Authentication: " + escapeHtml(event.authenticationStatus) + " · Related records: " + (event.relatedEvidence.join(", ") || "none recorded") + " · Statements: " + (event.relatedStatements.join(", ") || "none recorded") + "</p><p class='small muted'>" + escapeHtml(event.narrativeStatus) + (event.disputed ? " · Disputed: " + escapeHtml(event.disputeDetails) : "") + "</p><button class='button' data-action='timeline-node' data-id='" + event.id + "' " + (alreadyOnBoard ? "disabled aria-disabled='true'" : "") + ">" + (alreadyOnBoard ? "ALREADY ON DEDUCTION BOARD" : "ADD EVENT TO DEDUCTION BOARD") + "</button></div></article>";
  }).join("") || "<p class='no-results'>No timeline events match the current filters. Clear a filter or inspect another case record.</p>";
  const activeFilters = [activeTimelineEvidence ? "Evidence " + activeTimelineEvidence : "", activeTimelineEvent ? "Event " + activeTimelineEvent : ""].filter(Boolean).join(" · ");
  const filterClear = activeFilters ? "<div class='callout'><p>Filtered by " + escapeHtml(activeFilters) + ".</p><button class='text-button' data-action='clear-timeline-filter'>CLEAR RECORD FILTERS</button></div>" : "";
  const body = "<div class='screen-heading'><div><p class='eyebrow'>TIMELINE</p><h2>Design chronology and source status</h2><p class='muted'>Only initial case events and events connected to discovered records are shown. The design chronology is not an authenticated device timeline.</p></div><span class='status-label pending'>RECORD VALIDATION PENDING</span></div><div class='input-row'><label for='timeline-filter'>Filter by person</label><select id='timeline-filter' class='select-control' data-change='timeline-filter'><option value='all'>All people</option>" + data.characters.map(person => "<option value='" + person.id + "'" + (activeTimelineFilter === person.id ? " selected" : "") + ">" + escapeHtml(person.name) + "</option>").join("") + "</select></div>" + filterClear + "<div class='risk-banner'><p class='eyebrow'>DIG-004 / TIME SOURCE SEPARATION</p><dl class='field-grid'><div class='field'><dt>Original Terminal Time</dt><dd>" + (fields.originalTerminalTime || "NOT PROVIDED") + "</dd></div><div class='field'><dt>Server Event Time</dt><dd>" + (fields.serverEventTime || "NOT PROVIDED") + "</dd></div><div class='field'><dt>Time Zone</dt><dd>" + (fields.timeZone || "NOT PROVIDED") + "</dd></div><div class='field'><dt>Authentication Status</dt><dd>" + fields.authenticationStatus + "</dd></div><div class='field'><dt>Design Reference Time</dt><dd>" + fields.designReferenceTime + " · not authenticated</dd></div></dl><p>" + escapeHtml(fields.note) + "</p></div><section class='timeline-list'>" + eventHtml + "</section>";
  return renderGameFrame(body, "timeline");
}

function renderDeduction() {
  const board = deduction.snapshot();
  const snapshot = state.get();
  const discovered = data.evidence.filter(item => snapshot.discoveredEvidence.includes(item.id));
  const availableTimelineEvents = timelineSystem.visibleEvents(snapshot);
  const options = (items, labelOf) => items.map(item => "<option value='" + item.id + "'>" + escapeHtml(labelOf(item)) + "</option>").join("");
  const nodeLabel = node => node.type === "evidence" ? node.ref + " · " + evidenceName(node.ref) : node.type === "character" ? characterName(node.ref) : eventName(node.ref);
  const nodeHtml = board.nodes.length ? board.nodes.map(node => {
    const crossLink = node.type === "evidence"
      ? "<button class='text-button' data-action='view-evidence' data-id='" + node.ref + "'>OPEN EVIDENCE RECORD</button>"
      : node.type === "character"
        ? "<button class='text-button' data-action='view-character' data-id='" + node.ref + "'>OPEN INTERVIEW</button>"
        : "<button class='text-button' data-action='view-timeline-event' data-id='" + node.ref + "'>OPEN TIME EVENT</button>";
    return "<div class='board-node'><span class='status-label neutral'>" + escapeHtml(node.type.toUpperCase()) + "</span><p><strong>" + escapeHtml(nodeLabel(node)) + "</strong></p>" + (node.type === "evidence" ? "<p class='small muted'>Discovery: " + escapeHtml(stateLabel(node.ref)) + " · Source: " + escapeHtml(byId(data.evidence,node.ref).sourceStatus) + "</p>" : "") + crossLink + " <button class='text-button' data-action='remove-node' data-id='" + node.id + "'>REMOVE NODE</button></div>";
  }).join("") : "<p class='no-results'>Add a discovered record, person, or timeline event. Unknown evidence is not eligible.</p>";
  const edgeHtml = board.edges.length ? board.edges.map(edge => {
    const from = byId(board.nodes, edge.from);
    const to = byId(board.nodes, edge.to);
    return "<article class='connection-row'><p><span class='status-label blue'>" + escapeHtml(edge.relation) + "</span></p><p><strong>" + escapeHtml(from ? nodeLabel(from) : "Removed node") + "</strong> ↔ <strong>" + escapeHtml(to ? nodeLabel(to) : "Removed node") + "</strong></p><p>" + escapeHtml(edge.note) + "</p><form class='button-row' data-form='edit-edge'><input type='hidden' name='edgeId' value='" + edge.id + "'><select class='select-control' name='relation' aria-label='Change relation'>" + deduction.relations.map(relation => "<option" + (relation === edge.relation ? " selected" : "") + ">" + relation + "</option>").join("") + "</select><input class='text-control' name='note' value='" + escapeHtml(edge.note) + "' aria-label='Edit explanation'><button class='text-button'>UPDATE</button><button type='button' class='text-button button-danger' data-action='remove-edge' data-id='" + edge.id + "'>DELETE</button></form><p class='small muted'>This is a player hypothesis; source status and admissibility are unchanged.</p></article>";
  }).join("") : "<p class='no-results'>No connections yet. Add at least two nodes and state the reasoning in your own words.</p>";
  const boardOptions = board.nodes.map(node => "<option value='" + node.id + "'>" + escapeHtml(nodeLabel(node)) + "</option>").join("");
  const history = board.history.slice(-8).reverse().map(item => "<li class='small muted'>" + escapeHtml(item.sequence + ". " + item.type) + "</li>").join("");
  const body = "<div class='screen-heading'><div><p class='eyebrow'>DEDUCTION BOARD</p><h2>Build a reasoned hypothesis</h2><p class='muted'>The board never supplies an answer. Connections remain player-authored and can be revised.</p></div><button class='button' data-action='undo' " + (board.undoStack.length ? "" : "disabled") + ">UNDO</button></div><div class='callout'><strong>Evidence status and inference status stay separate.</strong> A connection never certifies a source, repairs custody, or changes legal use.</div><div class='board-grid panel'><section><p class='eyebrow'>ADD AVAILABLE NODES</p><form class='panel' data-form='add-node'><input type='hidden' name='type' value='evidence'><div class='input-row'><label for='node-evidence'>Discovered evidence</label><select class='select-control' id='node-evidence' name='id' " + (discovered.length ? "" : "disabled") + ">" + options(discovered, item => item.id + " — " + item.name) + "</select></div><button class='button' " + (discovered.length ? "" : "disabled") + ">ADD EVIDENCE</button></form><form class='panel' data-form='add-character'><label for='node-character'>Person</label><select class='select-control' id='node-character' name='id'>" + options(data.characters, item => item.name) + "</select><button class='button'>ADD PERSON</button></form><form class='panel' data-form='add-timeline'><label for='node-timeline'>Timeline reference</label><select class='select-control' id='node-timeline' name='id'>" + options(availableTimelineEvents, item => item.id + " — " + item.designTime + " — " + item.location) + "</select><button class='button' " + (availableTimelineEvents.length ? "" : "disabled") + ">ADD TIME NODE</button></form></section><section><p class='eyebrow'>PLAYER NODES</p>" + nodeHtml + "</section></div><section class='panel'><p class='eyebrow'>CREATE CONNECTION</p><form data-form='connect'><div class='two-column'><div class='input-row'><label for='edge-from'>From</label><select class='select-control' id='edge-from' name='from'>" + boardOptions + "</select></div><div class='input-row'><label for='edge-to'>To</label><select class='select-control' id='edge-to' name='to'>" + boardOptions + "</select></div></div><div class='two-column'><div class='input-row'><label for='edge-relation'>Relation</label><select class='select-control' id='edge-relation' name='relation'>" + deduction.relations.map(relation => "<option>" + relation + "</option>").join("") + "</select></div><div class='input-row'><label for='edge-note'>Your reasoning (required)</label><input class='text-control' id='edge-note' name='note' required maxlength='500'></div></div><button class='button button-primary' " + (board.nodes.length < 2 ? "disabled" : "") + ">ADD CONNECTION</button></form><div class='divider'></div><p class='eyebrow'>CONNECTION HISTORY</p><ol class='plain-list'>" + (history || "<li class='muted'>No actions recorded.</li>") + "</ol></section><section class='panel'><p class='eyebrow'>VISUAL LINK MAP</p>" + (board.nodes.length ? boardGraphSvg(board, nodeLabel) : "<p class='small muted'>Add nodes to visualize your investigation network.</p>") + "<div class='divider'></div><p class='eyebrow'>CURRENT CONNECTIONS</p>" + edgeHtml + "</section>";
  return renderGameFrame(body, "deduction");
}

function renderVerdict() {
  const result = endings.evaluate();
  const board = deduction.snapshot();
  const review = state.get().endingReview;
  const cards = endings.cards.map(card => {
    const status = result.endingId === card.id ? "CONDITIONS MET — READY TO CONCLUDE" : result.pendingEndingId === card.id ? "SOURCE GATES OPEN" : "CONDITIONS NOT MET";
    const view = result.status === "CANDIDATE" && result.endingId === card.id ? "<p><button class='button button-primary' data-action='play-ending'>ENTER ENDING</button></p>" : "";
    return "<article class='panel'><p class='eyebrow'>" + escapeHtml(card.id.toUpperCase()) + "</p><h3>" + escapeHtml(card.title) + "</h3><p>" + escapeHtml(card.subtitle) + "</p><p>" + escapeHtml(card.summary) + "</p><span class='status-label pending'>" + status + "</span>" + view + "</article>";
  }).join("");
  const edges = board.edges.map(edge => "<li>" + escapeHtml(edge.relation + " — " + edge.note) + "</li>").join("");
  const personOptions = data.characters.filter(person => person.id !== "voss").map(person => "<option value='" + person.id + "'" + (review.accusedCharacter === person.id ? " selected" : "") + ">" + escapeHtml(person.name) + "</option>").join("");
  const evidenceOptions = data.evidence.filter(item => state.get().discoveredEvidence.includes(item.id)).map(item => "<label class='checkline'><input type='checkbox' name='supportEvidence' value='" + item.id + "'" + (review.supportEvidence.includes(item.id) ? " checked" : "") + "><span>" + item.id + " — " + escapeHtml(item.name) + " <span class='muted'>/ " + escapeHtml(item.sourceStatus) + "</span></span></label>").join("");
  const proofGroups = data.endings.inferenceGroups.map(group => "<li class='record-row'><div><span class='evidence-id'>" + escapeHtml(group.id.toUpperCase()) + "</span><p class='small'>" + escapeHtml(group.evidence.join(" · ")) + "</p><p class='small muted'>" + escapeHtml(result.groupDetails[group.id]?.reason || "No review detail available.") + "</p></div><span class='status-label " + (result.groups[group.id] ? "blue" : "pending") + "'>" + (result.groups[group.id] ? "PLAYER LINKS COMPLETE" : "INCOMPLETE") + "</span></li>").join("");
  const qualityRows = review.supportEvidence.map(id => {
    const item = byId(data.evidence, id);
    return item ? "<tr><th scope='row'>" + escapeHtml(item.id) + "</th><td>" + escapeHtml(item.authenticityStatus) + "</td><td>" + escapeHtml(item.integrityStatus) + "</td><td>" + escapeHtml(item.chainOfCustodyStatus) + "</td><td>" + escapeHtml(item.legalStatus) + "</td></tr>" : "";
  }).join("");
  const decisionRows = state.get().decisionHistory.slice(-8).reverse().map(item => "<li class='record-row'><div><span class='mono'>" + escapeHtml(item.branchId + " · " + item.choiceId) + "</span><p class='small'>" + escapeHtml(item.result) + "</p><p class='small muted'>Ending-related action: " + (item.endingImpact ? "yes" : "no") + "</p></div></li>").join("") || "<li class='small muted'>No branching decisions recorded.</li>";
  const questionRows = state.get().openQuestions.map(item => "<li class='record-row'><div><strong>" + escapeHtml(characterName(item.characterId) + " · " + item.topic) + "</strong><p class='small muted'>" + escapeHtml(item.status + " · linked: " + (item.evidenceIds.join(", ") || "none")) + "</p></div></li>").join("") || "<li class='small muted'>No open questions recorded.</li>";
  const reviewForm = "<section class='panel'><p class='eyebrow'>PLAYER'S REVIEW DRAFT</p><p class='muted'>This records your current explanation for review. It does not submit a charge, authenticate evidence, or decide the ending.</p><form data-form='final-review'><div class='input-row'><label for='accused'>Proposed responsible person</label><select class='select-control' id='accused' name='accusedCharacter'><option value=''>No person selected</option>" + personOptions + "</select></div><div class='two-column'><div class='input-row'><label for='motive-note'>Proposed motive</label><textarea class='text-control' id='motive-note' name='motiveNote' maxlength='1000'>" + escapeHtml(review.motiveNote) + "</textarea></div><div class='input-row'><label for='process-note'>Proposed sequence</label><textarea class='text-control' id='process-note' name='processNote' maxlength='1200'>" + escapeHtml(review.processNote) + "</textarea></div></div><div class='input-row'><span class='eyebrow'>Evidence references you rely on</span><div class='button-stack'>" + (evidenceOptions || "<p class='small muted'>Discover evidence references before adding them to this review.</p>") + "</div></div><div class='two-column'><div class='input-row'><label for='alternative-note'>Alternative explanation considered</label><textarea class='text-control' id='alternative-note' name='alternativeExplanation' maxlength='1000'>" + escapeHtml(review.alternativeExplanation) + "</textarea></div><div class='input-row'><label for='procedure-note'>Unresolved source, custody, or procedure concerns</label><textarea class='text-control' id='procedure-note' name='procedureConcerns' maxlength='1000'>" + escapeHtml(review.procedureConcerns) + "</textarea></div></div><button class='button button-primary'>SAVE REVIEW DRAFT</button></form><div class='divider'></div><dl class='field-grid'><div class='field'><dt>Saved proposed person</dt><dd>" + escapeHtml(review.accusedCharacter ? characterName(review.accusedCharacter) : "None") + "</dd></div><div class='field'><dt>Inference status</dt><dd>PLAYER DRAFT ONLY</dd></div><div class='field'><dt>Procedure status</dt><dd>" + escapeHtml(review.procedureStatus) + "</dd></div></dl></section>";
  const endingPreview = result.status === "CANDIDATE" && result.card.outcomePreview
    ? "<section class='risk-banner'><p class='eyebrow'>ENDING PREVIEW — SOURCE-DERIVED NARRATIVE DRAFT</p>" + result.card.outcomePreview.map(paragraph => "<p>" + escapeHtml(paragraph) + "</p>").join("") + "<p class='small muted'>This preview is pending review and does not change the source-authentication or legal-status fields.</p></section>"
    : "";
  const headline = result.status === "CANDIDATE" ? "ENDING CANDIDATE: " + result.card.title : result.status === "BLOCKED" ? "INFERENCE COMPLETE — SOURCE GATE OPEN" : "NO ENDING CONDITION MET";
  const body = "<div class='screen-heading'><div><p class='eyebrow'>FINAL REVIEW</p><h2>State what your record supports</h2><p class='muted'>The system records your explanation. It does not accept a person-name guess as a verdict.</p></div><span class='status-label pending'>" + escapeHtml(headline) + "</span></div><div class='callout " + (result.status === "CANDIDATE" ? "" : "warn") + "'><p class='eyebrow'>" + escapeHtml(result.status) + "</p><p>" + escapeHtml(result.reason) + "</p><p class='small muted'>Ending conditions come from the consolidated design. Alternative routes and essential/supporting classifications remain pending review; the current gate has not been relaxed. This prototype does not include final cinematic assets or claim that missing source evidence is authenticated.</p></div>" + endingPreview + "<div class='two-column'><section class='callout'><p class='eyebrow'>INFERENCE STRUCTURE</p><p>" + board.nodes.length + " nodes · " + board.edges.length + " player-authored connections.</p><p>Review whether each claim is supported, contradicted, incomplete, or overturned. The software does not calculate guilt.</p><ul>" + (edges || "<li>No connections submitted.</li>") + "</ul></section><section class='callout warn'><p class='eyebrow'>PROCEDURAL STATUS</p><p>Unverified sources: " + data.evidence.filter(item => /PENDING|NOT PROVIDED|UNVERIFIED|PROVENANCE/i.test(item.sourceStatus + " " + item.integrity)).length + " registry items remain flagged.</p><p>Chain of custody and admissibility are conditional and are not decided by a UI state.</p><p><strong>Final verdict source gate:</strong> " + (result.endingId === "final-verdict" ? "READY" : "NOT CLEARED") + "</p></section></div>" + reviewForm + "<div class='panel'><p class='eyebrow'>FOUR ENDING INTERFACES</p><div class='two-column'>" + cards + "</div></div>";
  const branchReviewPanel = "<section class='panel'><p class='eyebrow'>PROOF GROUP REVIEW</p><p class='small muted'>A completed player link is an inference-board state. It does not authenticate the linked records or satisfy legal gates by itself.</p><ul class='plain-list'>" + proofGroups + "</ul></section><section class='panel'><p class='eyebrow'>SUPPORTING RECORD QUALITY</p><div class='table-scroll'><table class='review-table'><thead><tr><th scope='col'>Record</th><th scope='col'>Authenticity</th><th scope='col'>Integrity</th><th scope='col'>Custody</th><th scope='col'>Legal use</th></tr></thead><tbody>" + (qualityRows || "<tr><td colspan='5'>No discovered record selected in this review.</td></tr>") + "</tbody></table></div></section><div class='two-column'><section class='panel'><p class='eyebrow'>DECISION JOURNAL</p><ul class='plain-list'>" + decisionRows + "</ul></section><section class='panel'><p class='eyebrow'>OPEN QUESTIONS</p><ul class='plain-list'>" + questionRows + "</ul></section></div>";
  return renderGameFrame(body + branchReviewPanel, "verdict");
}

function renderEnding() {
  const playback = state.get().endingPlayback || {};
  const result = endings.evaluate();
  const card = endings.cards.find(item => item.id === playback.endingId);
  if (!card || playback.status !== "PREVIEW" || result.status !== "CANDIDATE" || result.endingId !== playback.endingId) {
    return "<main id='main-content' class='ending-screen'><section class='ending-copy'><p class='eyebrow'>ENDING REVIEW</p><h1>OUTCOME NOT AVAILABLE</h1><p>The ending conditions are no longer satisfied. Return to the case record for a fresh review.</p><button class='button button-primary' data-action='ending-review'>RETURN TO FINAL REVIEW</button></section></main>";
  }
  const endingClass = "ending-" + card.id;
  const sequence = (card.outcomePreview || []).map((paragraph, index) => "<article class='ending-beat'><span class='eyebrow'>SEQUENCE " + String(index + 1).padStart(2, "0") + "</span><p>" + escapeHtml(paragraph) + "</p></article>").join("");
  const characterConsequences = card.id === "silent-ward"
    ? "The evaluation route does not determine guilt, innocence, criminal responsibility, or automatic hospitalization. Any actual pause in proceedings depends on a documented lawful process."
    : card.id === "final-verdict"
      ? "This route presents a cumulative circumstantial case. It does not invent a jury finding or claim that absent source material has been authenticated."
      : card.id === "lost-truth"
        ? "The player's conclusion remains an investigative inference; procedural defects cannot be repaired by certainty or by the player's own account."
        : "The investigation record and the unrecorded contact shape the route preview. It does not imply that Noah predicted every player action.";
  return "<main id='main-content' class='ending-screen " + endingClass + "'><section class='ending-copy'>" + endingEmblem(card.id) + "<p class='eyebrow'>CASE CONCLUSION · " + escapeHtml(card.id.toUpperCase()) + "</p><h1>" + escapeHtml(card.title) + "</h1><p class='display-title'>" + escapeHtml(card.subtitle) + "</p><p class='ending-summary'>" + escapeHtml(card.summary) + "</p><div class='ending-sequence'>" + sequence + "</div>" + ((card.id === "final-verdict" || card.id === "lost-truth") && data.story?.finalReveal ? "<section class='panel'><p class='eyebrow'>" + escapeHtml(data.story.finalReveal.status) + "</p><ul class='plain-list'>" + data.story.finalReveal.facts.map(f => "<li>" + escapeHtml(f) + "</li>").join("") + "</ul></section>" : "") + "<section class='ending-consequence'><p class='eyebrow'>CHARACTER / CASE CONSEQUENCE</p><p>" + escapeHtml(characterConsequences) + "</p></section><div class='callout'><strong>Case Conclusion Recorded.</strong> Outcome determined by your investigation conduct, corroborated inference routes, and evidence handling.</div><div class='button-row'><button class='button button-primary' data-action='replay'>RESTART INVESTIGATION</button><button class='button' data-action='ending-review'>RETURN TO FINAL REVIEW</button></div></section></main>";
}

function renderCaseFiles() {
  const snapshot = state.get();
  const conduct = snapshot.conduct;
  const discoveredEvidence = data.evidence.filter(item => snapshot.discoveredEvidence.includes(item.id));
  const evidenceOptions = discoveredEvidence.map(item => "<option value='" + item.id + "'>" + item.id + " — " + escapeHtml(item.name) + "</option>").join("");
  const risks = [
    ["RISK-01","Noah 23:08 rights notice and custody status","UNVERIFIED"],
    ["RISK-02","Paperweight wiping method and trace formation","UNVERIFIED"],
    ["RISK-03","19:12 audio time from independent sources","UNVERIFIED"],
    ["RISK-04","Voss handwritten ledger entry-by-entry review","TRANSCRIPTION PENDING VERIFICATION"],
    ["RISK-05","Claire copy provenance and custody","UNVERIFIED"]
  ];
  const audioComparisonRefs = ["AUD-001", "AUD-002", "DIG-006", "FOR-004"];
  const audioComparisonReady = audioComparisonRefs.every(id => snapshot.discoveredEvidence.includes(id));
  const conductActions = "<section class='panel'><p class='eyebrow'>INVESTIGATION CONDUCT</p><p class='muted'>These simulated choices implement the approved PHASE 05 ending conditions. They add player-action flags only; they do not alter, authenticate, or physically move any original evidence.</p><div class='record-row'><div><strong>Assessment request</strong><p class='small muted'>A case action, not a court order or diagnosis.</p></div><div><span class='status-label " + (conduct.assessmentRequested ? "blue" : "neutral") + "'>" + (conduct.assessmentRequested ? "RECORDED" : "NOT RECORDED") + "</span><button class='button' data-action='conduct' data-conduct='request-assessment' " + (snapshot.discoveredEvidence.includes("TES-004") && !conduct.assessmentRequested ? "" : "disabled") + ">REQUEST ASSESSMENT</button></div></div><div class='record-row'><div><strong>Rely on the assessment as the primary explanation</strong><p class='small muted'>Only available after TES-004 is found and an assessment request is recorded.</p></div><div><span class='status-label " + (conduct.assessmentPrimary ? "pending" : "neutral") + "'>" + (conduct.assessmentPrimary ? "PRIMARY LENS RECORDED" : "NOT RECORDED") + "</span><button class='button' data-action='conduct' data-conduct='assessment-primary' " + (conduct.assessmentRequested && !conduct.assessmentPrimary ? "" : "disabled") + ">USE AS PRIMARY EXPLANATION</button></div></div><form class='panel' data-form='conduct-handoff'><label for='handoff-evidence'>Privately hand off a discovered evidence reference</label><div class='button-row'><select class='select-control' id='handoff-evidence' name='evidenceId' " + (discoveredEvidence.length ? "" : "disabled") + ">" + evidenceOptions + "</select><button class='button button-danger' " + (discoveredEvidence.length ? "" : "disabled") + ">RECORD PRIVATE HANDOFF</button></div></form><form class='panel' data-form='conduct-conceal'><label for='conceal-evidence'>Conceal a discovered reference from the case record</label><div class='button-row'><select class='select-control' id='conceal-evidence' name='evidenceId' " + (discoveredEvidence.length ? "" : "disabled") + ">" + evidenceOptions + "</select><button class='button button-danger' " + (discoveredEvidence.length ? "" : "disabled") + ">RECORD CONCEALMENT</button></div></form><div class='button-row'><button class='button button-danger' data-action='conduct' data-conduct='accept-clip-as-original' " + (snapshot.discoveredEvidence.includes("AUD-001") && !conduct.audioAcceptedAsOriginal ? "" : "disabled") + ">TREAT NOAH'S CLIP AS AN AUTHENTIC ORIGINAL</button><button class='button' data-action='conduct' data-conduct='recognize-audio-source' " + (audioComparisonReady && !conduct.audioSourceRecognized ? "" : "disabled") + ">RECORD SOURCE COMPARISON REVIEW</button><button class='button' data-action='conduct' data-conduct='identify-clip-as-edited' " + (conduct.audioSourceRecognized && !conduct.audioEditedIdentified ? "" : "disabled") + ">IDENTIFY SUBMITTED CLIP AS EDITED</button><button class='button button-danger' data-action='conduct' data-conduct='leak-direction' " + (conduct.leakedDirection ? "disabled" : "") + ">LEAK INVESTIGATION DIRECTION TO NOAH</button></div><p class='small muted'>Source comparison review records only that the player considered the four registry references. It does not authenticate missing audio or reports. The edited-clip entry records the player's interpretation, not a verified forensic conclusion.</p><ul class='plain-list'><li>Assessment request: " + (conduct.assessmentRequested ? "recorded" : "not recorded") + "</li><li>Private handoffs: " + conduct.privateHandoffs.length + "</li><li>Concealed references: " + conduct.concealedEvidence.length + "</li><li>Direction leaked: " + (conduct.leakedDirection ? "yes" : "no") + "</li><li>Clip treated as original: " + (conduct.audioAcceptedAsOriginal ? "yes" : "no") + "</li><li>Audio comparison reviewed: " + (conduct.audioSourceRecognized ? "yes" : "no") + "</li><li>Submitted clip identified as edited: " + (conduct.audioEditedIdentified ? "yes" : "no") + "</li><li>Off-record Noah contact: " + (conduct.offRecordNoahContact ? "yes" : "no") + "</li><li>Off-record account accepted: " + (conduct.offRecordAccountAccepted ? "yes" : "no") + "</li></ul></section>";
  const body = "<div class='screen-heading'><div><p class='eyebrow'>CASE FILES</p><h2>Source inventory</h2><p class='muted'>The workspace contains a consolidated Witness.docx and the PHASE 05 addendum, not separate approved PHASE 01–05 deliverables.</p></div><span class='status-label pending'>SOURCE MANIFEST AVAILABLE</span></div><div class='callout warn'><strong>Working rule.</strong> The consolidated design document supports only its written design summaries. Original evidence assets and underlying records are not present.</div><section class='panel'><p class='eyebrow'>OPEN RISKS</p>" + risks.map(item => "<div class='record-row'><div><span class='evidence-id'>" + item[0] + "</span><p>" + item[1] + "</p></div><span class='status-label pending'>" + item[2] + "</span></div>").join("") + "</section>" + conductActions + "<p class='small muted'>The source manifest and implementation notes are in docs/development. No approval status was changed by this prototype.</p>";
  return renderGameFrame(body, "");
}

function renderSettings() {
  const settings = state.get().settings;
  const isZh = settings.language === "zh";
  const tutorial = tutorialSystem.snapshot();
  const resetControl = tutorialResetConfirm
    ? "<div class='callout warn' role='group' aria-labelledby='tutorial-reset-question'><p id='tutorial-reset-question'><strong>" + (isZh ? "仅重置教程进度？" : "Reset tutorial progress only?") + "</strong> " + (isZh ? "已发现的证据、人物访谈、推理板、决策记录与结局状态都会保留。" : "Case discoveries, interviews, deduction board, decisions, and ending status will be kept.") + "</p><button class='button button-danger' data-action='tutorial-reset-confirm'>" + (isZh ? "确认重置" : "CONFIRM RESET") + "</button> <button class='text-button' data-action='tutorial-reset-cancel'>" + (isZh ? "取消" : "CANCEL") + "</button></div>"
    : "<button class='button' data-action='tutorial-reset'>" + (isZh ? "重置教程进度" : "RESET TUTORIAL PROGRESS") + "</button>";
  const body = "<div class='screen-heading'><div><p class='eyebrow'>SETTINGS</p><h2>Playback and access</h2></div></div><div class='toggle-row'><div><strong>Subtitles and sound descriptions</strong><p class='small muted'>Important information remains visible without audio.</p></div><label class='checkline'><input type='checkbox' data-setting='subtitles' " + (settings.subtitles ? "checked" : "") + "> ON</label></div><div class='toggle-row'><div><strong>Reduce motion</strong><p class='small muted'>Turns off decorative motion and shortens transitions.</p></div><label class='checkline'><input type='checkbox' data-setting='reduceMotion' " + (settings.reduceMotion ? "checked" : "") + "> ON</label></div><div class='toggle-row'><div><strong>Volume preference</strong><p class='small muted'>Controls Web Audio noir ambience and interaction cues.</p></div><input id='volume' type='range' min='0' max='100' value='" + settings.volume + "' data-setting='volume' aria-label='Volume preference'></div><div class='toggle-row'><div><strong>Interface language</strong><p class='small muted'>Case descriptions and all source summaries remain English in this prototype.</p></div><select class='select-control' data-setting='language'><option value='en' " + (settings.language === "en" ? "selected" : "") + ">English</option><option value='zh' " + (settings.language === "zh" ? "selected" : "") + ">简体中文 UI</option></select></div><section class='panel'><p class='eyebrow'>" + (isZh ? "调查引导" : "TUTORIAL") + " · " + escapeHtml(tutorial.globalStatus.replaceAll("_", " ")) + "</p><p class='small muted'>" + (isZh ? "重置调查指南不会清除案件调查进度。" : "Resetting the field guide does not reset the investigation.") + "</p>" + resetControl + "</section><div class='panel'><button class='button' data-action='screen' data-screen='menu'>RETURN TO MAIN MENU</button></div>";
  return renderGameFrame(body, "");
}

function renderCredits() {
  return renderGameFrame("<div class='screen-heading'><div><p class='eyebrow'>CREDITS</p><h2>THE LAST WITNESS</h2><p>Original interactive investigation prototype.</p></div></div><div class='callout'><p>Original game concept and case design are maintained in the supplied consolidated design document.</p><p>This implementation uses no third-party framework and includes no original case evidence or licensed external assets.</p></div>", "");
}

function render() {
  if (!data || !state) return;
  const active = document.activeElement;
  const focusKey = app.contains(active) ? {
    elementId:active.id,
    action:active.dataset.action || "",
    screen:active.dataset.screen || "",
    dataId:active.dataset.id || "",
    location:active.dataset.location || "",
    character:active.dataset.character || "",
    topic:active.dataset.topic || "",
    setting:active.dataset.setting || "",
    change:active.dataset.change || "",
    name:active.getAttribute("name") || "",
    value:active.value || "",
    form:active.closest("[data-form]") ? active.closest("[data-form]").dataset.form : "",
    isButton:active.tagName === "BUTTON"
  } : null;
  const previousScreen = lastRenderedScreen;
  document.documentElement.lang = state.get().settings.language === "zh" ? "zh-CN" : "en";
  const screen = state.get().currentScreen;
  let content;
  if (screen === "menu") content = renderMenu();
  else if (screen === "opening") content = renderOpening();
  else if (screen === "investigation") content = renderInvestigation();
  else if (screen === "evidence") content = renderEvidence();
  else if (screen === "interviews") content = renderInterviews();
  else if (screen === "timeline") content = renderTimeline();
  else if (screen === "deduction") content = renderDeduction();
  else if (screen === "verdict") content = renderVerdict();
  else if (screen === "ending") content = renderEnding();
  else if (screen === "case-files") content = renderCaseFiles();
  else if (screen === "settings") content = renderSettings();
  else if (screen === "help") content = renderHelp();
  else if (screen === "credits") content = renderCredits();
  else content = renderMenu();
  app.innerHTML = content + (notice ? "<div class='toast' role='status'>" + escapeHtml(notice) + "</div>" : (loadNotice ? "<div class='toast' role='status'>" + escapeHtml(loadNotice) + "</div>" : ""));
  lastRenderedScreen = screen;
  const tutorialProgress = tutorialSystem.snapshot();
  const activeTutorial = data.tutorials.modules.find(item => item.id === tutorialProgress.activeModule);
  const activeStep = activeTutorial && activeTutorial.steps[tutorialProgress.modules[activeTutorial.id].stepIndex];
  if (activeStep && activeStep.target) {
    const target = app.querySelector(activeStep.target);
    if (target) {
      target.classList.add("tutorial-target");
      target.setAttribute("aria-describedby", "tutorial-step-description");
    }
  }
  let focusTarget = null;
  if (focusKey && focusKey.elementId) focusTarget = document.getElementById(focusKey.elementId);
  if (!focusTarget && focusKey && focusKey.action) {
    focusTarget = Array.from(app.querySelectorAll("[data-action]")).find(element => element.dataset.action === focusKey.action && element.dataset.screen === focusKey.screen && element.dataset.id === focusKey.dataId && element.dataset.location === focusKey.location && element.dataset.character === focusKey.character && element.dataset.topic === focusKey.topic) || null;
  }
  if (!focusTarget && focusKey && focusKey.setting) focusTarget = app.querySelector("[data-setting='" + focusKey.setting + "']");
  if (!focusTarget && focusKey && focusKey.change) focusTarget = app.querySelector("[data-change='" + focusKey.change + "']");
  if (!focusTarget && focusKey && focusKey.name && focusKey.form) {
    const form = app.querySelector("[data-form='" + focusKey.form + "']");
    if (form) focusTarget = Array.from(form.querySelectorAll("[name]")).find(element => element.name === focusKey.name && (!focusKey.value || element.value === focusKey.value)) || null;
  }
  if (!focusTarget && focusKey && focusKey.isButton && focusKey.form) {
    const form = app.querySelector("[data-form='" + focusKey.form + "']");
    if (form) focusTarget = form.querySelector("button:not([type='button'])");
  }
  if (focusTarget) focusTarget.focus({ preventScroll:true });
  else if (previousScreen && previousScreen !== screen) {
    const heading = app.querySelector("#main-content h1, #main-content h2");
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll:true }); }
  }
}

function focusScreenHeading() {
  const heading = app.querySelector("#main-content h2, #main-content h1");
  if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll:true }); }
}

function focusTutorialHeading() {
  const heading = app.querySelector("#tutorial-heading, #tutorial-intro-heading, #main-content h2, #main-content h1");
  if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll:true }); }
}

function restoreTutorialExitFocus(returnScreen) {
  const trigger = tutorialTrigger;
  tutorialTrigger = null;
  if (returnScreen) navigateToScreen(returnScreen, false);
  const currentScreen = state.get().currentScreen;
  if (trigger && trigger.selector && (!trigger.screen || trigger.screen === currentScreen)) {
    const target = app.querySelector(trigger.selector);
    if (target && !target.disabled) {
      target.focus({ preventScroll:true });
      return;
    }
  }
  focusScreenHeading();
}

function closeActiveTutorial(reason) {
  const result = tutorialSystem.close(reason);
  if (result.ok) restoreTutorialExitFocus(result.returnScreen);
  return result;
}

function navigateToScreen(screen, triggerTutorial = true) {
  if (triggerTutorial) tutorialTrigger = null;
  state.navigate(screen);
  if (triggerTutorial) {
    const result = tutorialSystem.onScreenEntered(screen);
    if (result.ok) focusTutorialHeading();
  }
}

function setScreen(screen) { navigateToScreen(screen); }

function beginInvestigation() {
  tutorialTrigger = null;
  investigation.enter("police");
  navigateToScreen("investigation");
}

function resetForReplay(actionType = "RESTART_INVESTIGATION") {
  const settings = clone(state.get().settings);
  const tutorial = clone(state.get().tutorial);
  persistEnabled = true;
  tutorialTrigger = null;
  state.reset();
  selectedEvidence = null;
  activeTimelineFilter = "all";
  activeTimelineEvidence = null;
  activeTimelineEvent = null;
  state.update(snapshot => { snapshot.settings = settings; snapshot.tutorial = tutorial; snapshot.currentScreen = "opening"; }, actionType, {});
}

function syncConnectedEvidence() {
  const board = deduction.snapshot();
  const nodeMap = new Map(board.nodes.map(node => [node.id, node]));
  const ids = board.edges.flatMap(edge => [edge.from, edge.to]).map(nodeId => nodeMap.get(nodeId)).filter(node => node && node.type === "evidence").map(node => node.ref);
  evidenceSystem.synchronizeConnections(ids);
}

function handleAction(button) {
  const action = button.dataset.action;
  if (action === "screen") { setScreen(button.dataset.screen); return; }
  if (action === "new") {
    resetForReplay("NEW_INVESTIGATION");
    return;
  }
  if (action === "continue") {
    const result = state.hydrate();
    if (result.status === "RESTORED") tutorialSystem.onScreenEntered(state.get().currentScreen);
    if (result.status === "RESTORED") showNotice("Saved investigation restored.");
    else showNotice("No compatible save was available.");
    return;
  }
  if (action === "begin") { beginInvestigation(); return; }
  if (action === "tutorial-start") {
    tutorialTrigger = { screen:"opening", selector:"[data-action='tutorial-start']" };
    const result = tutorialSystem.startFirstRun();
    if (result.ok) focusTutorialHeading();
    return;
  }
  if (action === "tutorial-skip-all") { tutorialTrigger = null; tutorialSystem.skipAll(); beginInvestigation(); return; }
  if (action === "tutorial-next") {
    const moduleId = tutorialSystem.snapshot().activeModule;
    const result = tutorialSystem.advance();
    if (!result.ok) { showNotice(result.reason); return; }
    if (result.completed && moduleId === "case-introduction" && !result.returnScreen) beginInvestigation();
    else if (result.completed) restoreTutorialExitFocus(result.returnScreen);
    else focusTutorialHeading();
    return;
  }
  if (action === "tutorial-begin") {
    const moduleId = tutorialSystem.snapshot().activeModule;
    const result = tutorialSystem.advance();
    if (result.ok && result.completed && result.returnScreen) restoreTutorialExitFocus(result.returnScreen);
    else if (result.ok && result.completed && moduleId === "case-introduction") beginInvestigation();
    else if (!result.ok) showNotice(result.reason);
    return;
  }
  if (action === "tutorial-back") { tutorialSystem.back(); focusTutorialHeading(); return; }
  if (action === "tutorial-close" || action === "tutorial-skip") {
    closeActiveTutorial(action === "tutorial-skip" ? "SKIPPED_BY_PLAYER" : "CLOSED_BY_PLAYER");
    return;
  }
  if (action === "guide-replay") {
    const id = button.dataset.id;
    tutorialTrigger = { screen:"help", selector:"[data-action='guide-replay'][data-id='" + id + "']" };
    navigateToScreen(tutorialSystem.screenForModule(id), false);
    tutorialSystem.startModule(id, "help");
    focusTutorialHeading();
    return;
  }
  if (action === "tutorial-reset") { tutorialResetConfirm = true; render(); return; }
  if (action === "tutorial-reset-cancel") { tutorialResetConfirm = false; render(); return; }
  if (action === "tutorial-reset-confirm") {
    tutorialResetConfirm = false;
    tutorialPracticeDraft = null;
    tutorialSystem.reset();
    showNotice(state.get().settings.language === "zh" ? "教程进度已重置，案件调查进度已保留。" : "Tutorial progress reset. Case progress was kept.");
    return;
  }
  if (action === "save") {
    const result = state.save();
    showNotice(result.ok ? "Case saved on this device." : "Save could not be written: " + result.status);
    return;
  }
  if (action === "location") {
    const result = investigation.enter(button.dataset.id);
    if (result.ok) { audioSystem?.playCue("location"); audioSystem?.setAmbient(true); render(); }
    else showNotice(result.reason);
    return;
  }
  if (action === "act") {
    const result = narrativeSystem.selectAct(button.dataset.id);
    showNotice(result.ok ? "Chapter summary opened. Case facts and evidence status are unchanged." : result.reason);
    return;
  }
  if (action === "inspect") {
    const result = investigation.inspect(button.dataset.location, button.dataset.id);
    if (!result.ok) showNotice(result.reason);
    else {
      if (button.dataset.location === "police" && button.dataset.id === "case-board") tutorialSystem.recordAction("safe-case-inspection");
      const names = result.hotspot.evidence.length ? result.hotspot.evidence.join(", ") : "No evidence record attached.";
      audioSystem?.playCue("discover");
      showNotice(result.hotspot.label + " reviewed. Registry references: " + names + ".");
    }
    return;
  }
  if (action === "select-evidence") { selectedEvidence = button.dataset.id; evidenceSystem.markRead(selectedEvidence); render(); return; }
  if (action === "analyze") {
    const result = evidenceSystem.analyze(button.dataset.id);
    if (result.ok) audioSystem?.playCue("analyze");
    showNotice(result.ok ? "Design summary reviewed. This does not authenticate the underlying source." : "Review state: " + result.status);
    return;
  }
  if (action === "node-evidence") {
    const item = byId(data.evidence, button.dataset.id);
    if (!item || evidenceSystem.status(item.id) === "UNKNOWN") { showNotice("Only discovered records can be added to the deduction board."); return; }
    const result = deduction.addNode("evidence", item.id, item.name);
    showNotice(result.ok ? "Evidence reference added to your board." : result.reason);
    navigateToScreen("deduction");
    return;
  }
  if (action === "character") { state.setCharacter(button.dataset.id); return; }
  if (action === "mark-question") {
    const result = narrativeSystem.markQuestion(button.dataset.character, button.dataset.topic);
    showNotice(result.ok ? "Question saved in the case journal; no testimony or fact was added." : result.reason);
    return;
  }
  if (action === "timeline-evidence") {
    activeTimelineEvidence = button.dataset.id;
    activeTimelineEvent = null;
    activeTimelineFilter = "all";
    navigateToScreen("timeline");
    return;
  }
  if (action === "clear-timeline-filter") {
    activeTimelineEvidence = null;
    activeTimelineEvent = null;
    activeTimelineFilter = "all";
    render();
    return;
  }
  if (action === "timeline-node") {
    const event = byId(timelineSystem.visibleEvents(state.get()), button.dataset.id);
    if (!event) { showNotice("This event is not available from discovered records."); return; }
    const result = deduction.addNode("timeline", event.id, eventName(event.id));
    if (result.ok) navigateToScreen("deduction");
    showNotice(result.ok ? "Timeline event added as a player hypothesis node. Its time remains source-limited." : result.reason);
    return;
  }
  if (action === "view-evidence") {
    if (!state.get().discoveredEvidence.includes(button.dataset.id)) { showNotice("Undiscovered records stay outside the archive view."); return; }
    selectedEvidence = button.dataset.id;
    evidenceSystem.markRead(selectedEvidence);
    navigateToScreen("evidence");
    return;
  }
  if (action === "view-character") { state.setCharacter(button.dataset.id); navigateToScreen("interviews"); return; }
  if (action === "view-timeline-event") {
    activeTimelineEvidence = null;
    activeTimelineEvent = button.dataset.id;
    activeTimelineFilter = "all";
    navigateToScreen("timeline");
    return;
  }
  if (action === "conduct") {
    const result = conductSystem.act(button.dataset.conduct);
    showNotice(result.ok ? result.note : result.reason);
    return;
  }
  if (action === "ask") {
    const result = interrogation.ask(button.dataset.character, button.dataset.topic);
    if (result.ok) audioSystem?.playCue("interview");
    showNotice(result.text || "Interview action recorded.");
    return;
  }
  if (action === "interview-choice") {
    const result = interrogation.choose(button.dataset.character, button.dataset.topic, button.dataset.choice);
    if (result.ok) audioSystem?.playCue("interview");
    showNotice(result.ok ? result.text : result.reason);
    return;
  }
  if (action === "undo") { const result = deduction.undo(); if (result.ok) syncConnectedEvidence(); showNotice(result.ok ? "Last board operation undone." : result.reason); return; }
  if (action === "remove-node") { const result = deduction.removeNode(button.dataset.id); if (result.ok) syncConnectedEvidence(); showNotice(result.ok ? "Node removed. History retained." : result.reason); return; }
  if (action === "remove-edge") { const result = deduction.removeEdge(button.dataset.id); if (result.ok) syncConnectedEvidence(); showNotice(result.ok ? "Connection removed. History retained." : result.reason); return; }
  if (action === "evaluate-endings") { showNotice(endings.evaluate().reason); return; }
  if (action === "play-ending") {
    const result = endings.preview();
    if (result.ok) audioSystem?.playCue(result.endingId === "final-verdict" ? "ending-good" : result.endingId === "last-witness" ? "ending-dark" : "ending-warn");
    else showNotice(result.reason);
    return;
  }
  if (action === "ending-review") { navigateToScreen("verdict"); return; }
  if (action === "replay") { resetForReplay(); return; }
}

app.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (button) handleAction(button);
});

app.addEventListener("change", event => {
  const target = event.target;
  if (target.matches("[data-setting]")) {
    const name = target.dataset.setting;
    const value = name === "volume" ? Number(target.value) : name === "language" ? target.value : Boolean(target.checked);
    state.setSetting(name, value);
    if (name === "reduceMotion") document.body.classList.toggle("reduce-motion", value);
    if (name === "volume") audioSystem?.syncVolume();
  }
  if (target.matches("form[data-form='tutorial-practice'] input[name='relation']")) {
    tutorialPracticeDraft = { ...(tutorialPracticeDraft || {}), relation:target.value };
  }
  if (target.matches("[data-change='timeline-filter']")) { activeTimelineFilter = target.value; render(); }
});

app.addEventListener("input", event => {
  const target = event.target;
  if (target.matches("form[data-form='tutorial-practice'] textarea[name='note']")) {
    tutorialPracticeDraft = { ...(tutorialPracticeDraft || {}), note:target.value };
  }
});

app.addEventListener("submit", event => {
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(form).entries());
  if (form.dataset.form === "tutorial-practice") {
    tutorialPracticeDraft = null;
    const result = tutorialSystem.submitPractice(fields.relation, fields.note);
    if (!result.ok && (!fields.relation || !String(fields.note || "").trim())) showNotice(result.reason);
  } else if (form.dataset.form === "present-evidence") {
    const result = interrogation.presentEvidence(fields.characterId, fields.evidenceId, fields.topic || "");
    showNotice(result.text);
  } else if (form.dataset.form === "resolve-question") {
    const result = narrativeSystem.linkQuestionEvidence(fields.questionId, fields.evidenceId);
    showNotice(result.ok ? "Record linked for review. The question remains unresolved until the player assesses it." : result.reason);
  } else if (form.dataset.form === "add-node") {
    const item = byId(data.evidence, fields.id);
    if (evidenceSystem.status(fields.id) === "UNKNOWN") { showNotice("Undiscovered evidence cannot enter the board."); return; }
    const result = deduction.addNode("evidence", fields.id, item.name);
    showNotice(result.ok ? "Evidence node added." : result.reason);
  } else if (form.dataset.form === "add-character") {
    const person = byId(data.characters, fields.id);
    const result = deduction.addNode("character", person.id, person.name);
    showNotice(result.ok ? "Person node added." : result.reason);
  } else if (form.dataset.form === "add-timeline") {
    const eventItem = byId(data.timeline.events, fields.id);
    if (!eventItem || !timelineSystem.visibleEvents(state.get()).some(item => item.id === eventItem.id)) { showNotice("This timeline event has not been unlocked by a discovered record."); return; }
    const result = deduction.addNode("timeline", eventItem.id, eventName(eventItem.id));
    showNotice(result.ok ? "Timeline node added." : result.reason);
  } else if (form.dataset.form === "connect") {
    const result = deduction.connect(fields.from, fields.to, fields.relation, fields.note);
    if (!result.ok) { showNotice(result.reason); return; }
    syncConnectedEvidence();
    audioSystem?.playCue(fields.relation === "CONTRADICTS" || fields.relation === "EXCLUDES" ? "contradict" : "connect");
    showNotice("Player-authored relation added. Source authenticity and admissibility are unchanged.");
  } else if (form.dataset.form === "edit-edge") {
    const result = deduction.editEdge(fields.edgeId, { relation:fields.relation, note:fields.note });
    if (result.ok) syncConnectedEvidence();
    showNotice(result.ok ? "Connection updated; previous state remains in history." : result.reason);
  } else if (form.dataset.form === "conduct-handoff" || form.dataset.form === "conduct-conceal") {
    const type = form.dataset.form === "conduct-handoff" ? "private-handoff" : "conceal-evidence";
    const result = conductSystem.act(type, { evidenceId:fields.evidenceId });
    showNotice(result.ok ? result.note : result.reason);
  } else if (form.dataset.form === "final-review") {
    const selectedEvidence = Array.from(form.querySelectorAll("input[name='supportEvidence']:checked")).map(input => input.value).filter(id => state.get().discoveredEvidence.includes(id));
    const allowedPeople = data.characters.filter(person => person.id !== "voss").map(person => person.id);
    const accusedCharacter = allowedPeople.includes(fields.accusedCharacter) ? fields.accusedCharacter : "";
    state.update(snapshot => {
      snapshot.endingReview = { ...snapshot.endingReview, accusedCharacter, motiveNote:fields.motiveNote || "", processNote:fields.processNote || "", supportEvidence:selectedEvidence, alternativeExplanation:fields.alternativeExplanation || "", procedureConcerns:fields.procedureConcerns || "", inferenceStatus:"PLAYER DRAFT ONLY", procedureStatus:"UNVERIFIED", selectedEnding:null };
    }, "FINAL_REVIEW_DRAFT_SAVED", { accusedCharacter, supportEvidence:selectedEvidence.length });
    showNotice("Review draft saved. No charge, evidence status, or ending was determined.");
  }
});

document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || !tutorialSystem || !tutorialSystem.snapshot().activeModule) return;
  const target = event.target;
  if (target && target.closest && target.closest(".tutorial-note form") && target.matches("input, textarea, select")) {
    event.preventDefault();
    focusTutorialHeading();
    return;
  }
  event.preventDefault();
  closeActiveTutorial("ESCAPE");
});

async function start() {
  try {
    data = await loadData();
    validateDataBundle(data);
    const storage = createStorage(globalThis.localStorage, data.config.saveKey);
    state = createGameState(undefined, storage);
    const loaded = state.hydrate();
    document.body.classList.toggle("reduce-motion", Boolean(state.get().settings.reduceMotion));
    persistEnabled = loaded.status === "RESTORED";
    if (loaded.status === "CORRUPT_OR_UNAVAILABLE" || loaded.status === "INCOMPATIBLE") loadNotice = "An unreadable or incompatible save was detected. It has not been deleted. Start a new investigation only if you intend to replace it.";
    evidenceSystem = createEvidenceSystem(state);
    timelineSystem = createTimelineSystem(data.timeline);
    deduction = createDeductionSystem(state, data.evidence, data.characters, data.timeline.events);
    endings = createEndingSystem(data.endings, state, data.evidence);
    tutorialSystem = createTutorialSystem(data.tutorials, state);
    audioSystem = createAudioSystem(state);
    narrativeSystem = createNarrativeSystem(data.story, state, data.evidence, () => Boolean(endings.evaluate().theoryComplete));
    investigation = createInvestigationSystem(data, evidenceSystem, state, narrativeSystem);
    interrogation = createInterrogationSystem(data, evidenceSystem, state, narrativeSystem);
    conductSystem = createInvestigationConductSystem(state, data.evidence, narrativeSystem);
    syncConnectedEvidence();
    state.subscribe(snapshot => { if (persistEnabled) storage.save(snapshot); render(); });
    render();
  } catch (error) {
    app.innerHTML = "<main class='noscript'><h1>Prototype could not start</h1><p>" + escapeHtml(error.message) + "</p><p>Start the local server from the project root and refresh.</p></main>";
  }
}

start();
