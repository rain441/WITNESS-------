import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createGameState, createInitialState } from "../js/state/gameState.js";
import { createEvidenceSystem } from "../js/systems/evidence.js";
import { createDeductionSystem } from "../js/systems/deduction.js";
import { createEndingSystem } from "../js/systems/endings.js";
import { createInvestigationConductSystem } from "../js/systems/investigationConduct.js";
import { createInterrogationSystem } from "../js/systems/interrogation.js";
import { createTimelineSystem } from "../js/systems/timeline.js";
import { createNarrativeSystem } from "../js/systems/narrative.js";
import { createInvestigationSystem } from "../js/systems/investigation.js";
import { createTutorialSystem } from "../js/systems/tutorial.js";
import { createAudioSystem } from "../js/systems/audio.js";
import { sceneArtwork, characterPortrait, boardGraphSvg, endingEmblem } from "../js/systems/visuals.js";
import { validateDataBundle } from "../js/utils/validation.js";
import { createStorage } from "../js/utils/storage.js";

const readJson = async path => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
async function dataBundle() {
  const [config, characters, locations, evidence, timeline, dialogues, endings, story, tutorials] = await Promise.all([
    readJson("../data/game/config.json"), readJson("../data/game/characters.json"), readJson("../data/game/locations.json"),
    readJson("../data/game/evidence.json"), readJson("../data/game/timeline.json"), readJson("../data/game/dialogues.json"), readJson("../data/game/endings.json"), readJson("../data/game/story.json"), readJson("../data/game/tutorials.json")
  ]);
  return { config, characters, locations, evidence, timeline, dialogues, endings, story, tutorials };
}
function memoryStorage() {
  const map = new Map();
  return { getItem:key => map.has(key) ? map.get(key) : null, setItem:(key,value) => map.set(key,value), removeItem:key => map.delete(key) };
}

test("case data has unique IDs and valid cross references", async () => {
  assert.equal(validateDataBundle(await dataBundle()), true);
});

test("evidence progress is separate from source and legal status", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const evidence = createEvidenceSystem(state);
  assert.equal(evidence.status("PHY-001"), "UNKNOWN");
  assert.equal(evidence.analyze("PHY-001").ok, false);
  evidence.discover("PHY-001", "test");
  assert.equal(evidence.analyze("PHY-001").ok, true);
  evidence.markConnected(["PHY-001"]);
  assert.equal(evidence.status("PHY-001"), "CONNECTED");
  evidence.synchronizeConnections([]);
  assert.equal(evidence.status("PHY-001"), "ANALYZED");
  const registryItem = data.evidence.find(item => item.id === "PHY-001");
  assert.equal(registryItem.sourceStatus, "VERIFIED");
  assert.equal(registryItem.evidenceRole, "ESSENTIAL");
  assert.match(registryItem.legalUse, /ADMISSIBLE/);
});

test("unknown evidence cannot enter the deduction board; history and undo work", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const board = createDeductionSystem(state, data.evidence, data.characters, data.timeline.events);
  assert.equal(board.addNode("evidence", "DIG-004").ok, false);
  state.update(snapshot => snapshot.discoveredEvidence.push("DIG-004"));
  const first = board.addNode("evidence", "DIG-004", "Terminal record");
  const second = board.addNode("character", "noah", "Noah Reed");
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  const relation = board.connect(first.node.id, second.node.id, "CONTRADICTS", "My proposed comparison.");
  assert.equal(relation.ok, true);
  assert.equal(board.snapshot().edges.length, 1);
  assert.equal(board.editEdge(relation.edge.id, { relation:"CONTEXTUALIZES", note:"Revised player explanation." }).ok, true);
  assert.equal(board.snapshot().edges[0].relation, "CONTEXTUALIZES");
  assert.equal(board.undo().ok, true);
  assert.equal(board.snapshot().edges[0].relation, "CONTRADICTS");
  assert.equal(board.removeEdge(relation.edge.id).ok, true);
  assert.equal(board.snapshot().edges.length, 0);
  assert.equal(board.removeNode(second.node.id).ok, true);
  assert.equal(board.snapshot().nodes.length, 1);
  assert.ok(board.snapshot().history.length >= 5);
});

test("DIG-004 never fills missing raw time fields from its design reference", async () => {
  const data = await dataBundle();
  const timeline = createTimelineSystem(data.timeline);
  const fields = timeline.dig004Fields();
  assert.equal(fields.originalTerminalTime, null);
  assert.equal(fields.serverEventTime, null);
  assert.equal(fields.timeZone, null);
  assert.equal(fields.authenticationStatus, "UNVERIFIED");
  assert.equal(fields.designReferenceTime, "22:06");
});

test("ending evaluation remains blocked and cannot be forced by selection", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const system = createEndingSystem(data.endings, state, data.evidence);
  assert.equal(system.evaluate().status, "INCOMPLETE");
  assert.equal(system.select("final-verdict").ok, false);
});

test("contradictory and contextual links cannot satisfy a corroboration proof group", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const group = data.endings.inferenceGroups.find(item => item.id === "homicide");
  state.update(snapshot => {
    snapshot.discoveredEvidence = [...group.evidence];
    snapshot.analyzedEvidence = [...group.evidence];
  });
  const board = createDeductionSystem(state, data.evidence, data.characters, data.timeline.events);
  const nodes = group.evidence.map(id => board.addNode("evidence", id, id).node);
  board.connect(nodes[0].id, nodes[1].id, "CONTRADICTS", "Test-only contradiction.");
  board.connect(nodes[1].id, nodes[2].id, "CONTEXTUALIZES", "Test-only context link.");
  const endings = createEndingSystem(data.endings, state, data.evidence);
  let review = endings.evaluate();
  assert.equal(review.groups.homicide, false);
  assert.match(review.groupDetails.homicide.reason, /Resolve or overturn/i);
  board.editEdge(state.get().board.edges[0].id, { relation:"CORROBORATES" });
  review = endings.evaluate();
  assert.equal(review.groups.homicide, false, "Contextualization does not supply a corroborating path.");
  board.editEdge(state.get().board.edges[1].id, { relation:"CORROBORATES" });
  review = endings.evaluate();
  assert.equal(review.groups.homicide, true);
});

test("Silent Ward and Last Witness candidates follow recorded conduct, in priority order", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const evidence = createEvidenceSystem(state);
  const conduct = createInvestigationConductSystem(state, data.evidence);
  const endings = createEndingSystem(data.endings, state, data.evidence);
  evidence.discover("TES-004", "test");
  assert.equal(conduct.act("request-assessment").ok, true);
  assert.equal(conduct.act("assessment-primary").ok, true);
  assert.equal(endings.evaluate().endingId, "silent-ward");
  evidence.discover("AUD-001", "test");
  evidence.discover("AUD-002", "test");
  evidence.discover("DIG-006", "test");
  evidence.discover("FOR-004", "test");
  assert.equal(conduct.act("recognize-audio-source").ok, true);
  assert.equal(state.get().conduct.audioSourceRecognized, true);
  assert.equal(conduct.act("private-handoff", { evidenceId:"AUD-001" }).ok, true);
  assert.equal(conduct.act("accept-clip-as-original").ok, true);
  assert.equal(conduct.act("off-record-noah-contact").ok, true);
  assert.equal(endings.evaluate().endingId, "silent-ward", "An unrecorded contact alone does not prove reliance on Noah's account.");
  assert.equal(conduct.act("accept-off-record-account").ok, true);
  assert.equal(endings.evaluate().endingId, "last-witness");
});

test("audio-source review requires all comparison references and never authenticates them", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const evidence = createEvidenceSystem(state);
  const conduct = createInvestigationConductSystem(state, data.evidence);
  evidence.discover("AUD-001", "test");
  assert.equal(conduct.act("recognize-audio-source").ok, false);
  assert.equal(conduct.act("identify-clip-as-edited").ok, false);
  for (const id of ["AUD-002", "DIG-006", "FOR-004"]) evidence.discover(id, "test");
  assert.equal(conduct.act("recognize-audio-source").ok, true);
  assert.equal(state.get().conduct.audioSourceRecognized, true);
  assert.equal(data.evidence.find(item => item.id === "AUD-001").sourceStatus, "VERIFIED");
  assert.equal(data.evidence.find(item => item.id === "AUD-002").sourceStatus, "VERIFIED");
});

test("Lost Truth can be a candidate after a connected theory and multiple damaged evidence lines", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const allIds = [...new Set([...data.endings.finalVerdict.requiredAuthenticatedEvidence, "DIG-003", "FOR-003"])];
  state.update(snapshot => { snapshot.discoveredEvidence = [...allIds]; snapshot.analyzedEvidence = [...allIds]; });
  const board = createDeductionSystem(state, data.evidence, data.characters, data.timeline.events);
  const conduct = createInvestigationConductSystem(state, data.evidence);
  assert.equal(conduct.act("recognize-audio-source").ok, true);
  assert.equal(conduct.act("identify-clip-as-edited").ok, true);
  const nodes = allIds.map(id => board.addNode("evidence", id, id).node);
  for (let index = 1; index < nodes.length; index++) {
    assert.equal(board.connect(nodes[index - 1].id, nodes[index].id, "CORROBORATES", "Manual test relation.").ok, true);
  }
  state.update(snapshot => {
    snapshot.endingReview.accusedCharacter = "noah";
    snapshot.endingReview.motiveNote = "Motive summary for the test.";
    snapshot.endingReview.processNote = "Sequence summary for the test.";
    snapshot.endingReview.supportEvidence = [...allIds];
  });
  const endings = createEndingSystem(data.endings, state, data.evidence);
  assert.equal(endings.evaluate().endingId, "final-verdict", "Clean verified theory reaches Final Verdict.");
  assert.equal(conduct.act("private-handoff", { evidenceId:"HID-001" }).ok, true);
  assert.equal(conduct.act("conceal-evidence", { evidenceId:"AUD-001" }).ok, true);
  assert.equal(endings.evaluate().endingId, "lost-truth");
});

test("Final Verdict requires edited-audio identification and independent verified source origins", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const requiredIds = data.endings.finalVerdict.requiredAuthenticatedEvidence;
  const allInferenceIds = [...new Set(data.endings.inferenceGroups.flatMap(group => group.evidence))];
  const allNeededIds = [...new Set([...requiredIds, ...allInferenceIds])];
  state.update(snapshot => { snapshot.discoveredEvidence = allNeededIds; snapshot.analyzedEvidence = allNeededIds; });
  const board = createDeductionSystem(state, data.evidence, data.characters, data.timeline.events);
  const nodeByEvidence = new Map();
  for (const id of allInferenceIds) nodeByEvidence.set(id, board.addNode("evidence", id, id).node);
  for (const group of data.endings.inferenceGroups) {
    const routeIds = group.routes ? group.routes[0].evidence : group.evidence;
    for (let index = 1; index < routeIds.length; index++) {
      board.connect(nodeByEvidence.get(routeIds[index - 1]).id, nodeByEvidence.get(routeIds[index]).id, "CORROBORATES", "Test fixture relation only.");
    }
  }
  const conduct = createInvestigationConductSystem(state, data.evidence);
  assert.equal(conduct.act("recognize-audio-source").ok, true);
  assert.equal(conduct.act("identify-clip-as-edited").ok, true);
  state.update(snapshot => {
    snapshot.endingReview.accusedCharacter = "noah";
    snapshot.endingReview.motiveNote = "Test fixture motive.";
    snapshot.endingReview.processNote = "Test fixture process.";
    snapshot.endingReview.supportEvidence = requiredIds.filter(id => id !== "DOC-003");
  });
  const endings = createEndingSystem(data.endings, state, data.evidence);
  assert.equal(endings.evaluate().theoryComplete, false, "A missing item in the current hard-gate list is not silently substituted.");
  state.update(snapshot => { snapshot.endingReview.supportEvidence = allNeededIds; });
  for (const item of data.evidence) {
    item.sourceStatus = "AUTHENTICATED";
    item.integrity = "COMPLETE";
    item.custody = "COMPLETE VERIFIED";
    item.legalUse = "ADMISSIBLE";
    item.verifiedSourceOriginId = "one-shared-origin";
  }
  assert.equal(endings.evaluate().status, "BLOCKED", "A single shared origin cannot satisfy cumulative independent support.");
  for (const id of allNeededIds) data.evidence.find(item => item.id === id).verifiedSourceOriginId = id;
  assert.equal(endings.evaluate().endingId, "final-verdict");
});

test("interviews exclude the deceased Voss and require discovered evidence", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const evidence = createEvidenceSystem(state);
  const interviews = createInterrogationSystem(data, evidence, state);
  assert.equal(interviews.canInterview("voss"), false);
  assert.equal(interviews.presentEvidence("noah", "DIG-004").ok, false);
  evidence.discover("DIG-004", "test");
  assert.equal(interviews.presentEvidence("noah", "DIG-004").ok, true);
});

test("interview branches change only after the related evidence is discovered and remain labeled as draft", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const evidence = createEvidenceSystem(state);
  const interviews = createInterrogationSystem(data, evidence, state);
  const initial = interviews.ask("noah", "The submitted audio clip");
  assert.match(initial.text, /clip you brought in and the meeting source are separate records/i);
  evidence.discover("AUD-002", "test");
  const challenged = interviews.ask("noah", "The submitted audio clip");
  assert.match(challenged.text, /separately catalogued notified recording/i);
  assert.equal(challenged.draft, true);
  assert.equal(state.get().dialogueHistory.at(-1).draft, true);
});

test("branching journal records investigation order, evidence-dependent dialogue, and open questions without changing source status", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const evidence = createEvidenceSystem(state);
  const narrative = createNarrativeSystem(data.story, state, data.evidence);
  const investigation = createInvestigationSystem(data, evidence, state, narrative);
  const interviews = createInterrogationSystem(data, evidence, state, narrative);

  assert.equal(investigation.enter("archive").ok, true);
  assert.equal(investigation.enter("lab").ok, true);
  evidence.discover("DIG-004", "test");
  evidence.discover("DIG-001", "test");
  const response = interviews.ask("noah", "The time you left");
  assert.match(response.text, /access and exit alarm index/i, "The newest discovered matching record drives the draft branch.");
  assert.equal(response.draft, true);
  assert.equal(interviews.ask("noah", "The time you left").branchId, "interview:noah:the-time-you-left");

  const question = narrative.markQuestion("noah", "The time you left");
  assert.equal(question.ok, true);
  assert.equal(narrative.linkQuestionEvidence(question.question.id, "DIG-004").ok, true);
  assert.equal(state.get().openQuestions[0].status, "UNDER REVIEW");
  assert.deepEqual(narrative.routeSummary().map(item => item.locationId), ["archive", "lab"]);
  assert.ok(state.get().branchHistory.every(branch => Array.isArray(branch.availableChoices)));
  assert.ok(state.get().branchHistory.every(branch => branch.permanentlyMissedContent.length === 0));
  assert.equal(data.evidence.find(item => item.id === "DIG-004").sourceStatus, "VERIFIED");
});

test("interview branches enforce declared prerequisites and allow explicit evidence context", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const evidence = createEvidenceSystem(state);
  data.dialogues.characters.noah.topics.find(item => item.topic === "The night at North Annex").requiresEvidence = ["PHY-001"];
  const interviews = createInterrogationSystem(data, evidence, state);
  assert.equal(interviews.ask("noah", "The night at North Annex").ok, false);
  assert.equal(interviews.ask("noah", "The night at North Annex").missingEvidence[0], "PHY-001");
  evidence.discover("PHY-001", "test");
  assert.equal(interviews.ask("noah", "The night at North Annex").ok, true);
  evidence.discover("DIG-004", "test");
  assert.match(interviews.presentEvidence("noah", "DIG-004", "The time you left").text, /terminal authentication and drive-ejection event/i);
  assert.equal(interviews.presentEvidence("noah", "DIG-004", "The submitted audio clip").ok, false);
});

test("interview history records contradictions already raised without inventing a character reaction", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const evidence = createEvidenceSystem(state);
  evidence.discover("PHY-002", "test");
  const board = createDeductionSystem(state, data.evidence, data.characters, data.timeline.events);
  const evidenceNode = board.addNode("evidence", "PHY-002", "Clothing record").node;
  const personNode = board.addNode("character", "noah", "Noah Reed").node;
  const edge = board.connect(evidenceNode.id, personNode.id, "CONTRADICTS", "Player test comparison only.").edge;
  const interviews = createInterrogationSystem(data, evidence, state);
  const result = interviews.ask("noah", "The night at North Annex");
  assert.equal(result.exposedContradictions.length, 1);
  assert.equal(state.get().dialogueHistory.at(-1).reactionStatus, "PLAYER CONTRADICTION RECORDED — CHARACTER REACTION TEXT PENDING APPROVAL");
  assert.equal(state.get().dialogueHistory.at(-1).draft, true);
  board.editEdge(edge.id, { relation:"OVERTURNED" });
  const afterRevision = interviews.ask("noah", "The night at North Annex");
  assert.deepEqual(afterRevision.exposedContradictions, []);
  assert.equal(data.evidence.find(item => item.id === "PHY-002").sourceStatus, "VERIFIED");
});

test("chapter review preserves current evidence gates and ACT V still requires the theory gate", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  let theoryComplete = false;
  const narrative = createNarrativeSystem(data.story, state, data.evidence, () => theoryComplete);
  assert.equal(narrative.availableActs().find(act => act.id === "act-2").unlocked, false);
  assert.equal(narrative.selectAct("act-2").ok, false);
  state.update(snapshot => {
    snapshot.discoveredEvidence = [
      ...new Set([
        ...data.story.acts.flatMap(act => act.unlockEvidence),
        ...data.story.acts.flatMap(act => (act.unlockAnyGroups || []).map(g => g[0]))
      ])
    ];
  });
  assert.equal(narrative.availableActs().find(act => act.id === "act-2").unlocked, true);
  assert.equal(narrative.availableActs().find(act => act.id === "act-5").unlocked, false);
  theoryComplete = true;
  assert.equal(narrative.availableActs().find(act => act.id === "act-5").unlocked, true);
});

test("normal, Claire-first, ECHO-first, and audio-first location routes remain revisitable", async () => {
  const data = await dataBundle();
  const routes = [
    { path:["police", "office", "lab", "archive", "audio", "interview-room", "clinic", "forensics"], hotspot:"initial-interview", person:"noah", topic:"The night at North Annex" },
    { path:["archive", "interview-room", "office", "lab", "audio", "clinic", "forensics", "police"], hotspot:"claire-copy", person:"claire", topic:"Her copy of project records" },
    { path:["archive", "office", "lab", "police", "interview-room", "audio", "forensics", "clinic"], hotspot:"voss-records", person:"noah", topic:"PROJECT ECHO" },
    { path:["audio", "lab", "police", "archive", "office", "forensics", "interview-room", "clinic"], hotspot:"edited-audio", person:"noah", topic:"The submitted audio clip" }
  ];
  for (const route of routes) {
    const state = createGameState(createInitialState(), createStorage(memoryStorage()));
    const evidence = createEvidenceSystem(state);
    const narrative = createNarrativeSystem(data.story, state, data.evidence);
    const investigation = createInvestigationSystem(data, evidence, state, narrative);
    const interviews = createInterrogationSystem(data, evidence, state, narrative);
    assert.equal(investigation.enter(route.path[0]).ok, true);
    const location = data.locations.find(item => item.id === route.path[0]);
    const hotspot = location.hotspots.find(item => item.id === route.hotspot);
    assert.ok(hotspot, "The route's first location has the expected hotspot.");
    assert.equal(investigation.inspect(route.path[0], route.hotspot).ok, true);
    assert.equal(interviews.ask(route.person, route.topic).ok, true);
    for (const locationId of route.path.slice(1)) assert.equal(investigation.enter(locationId).ok, true);
    assert.deepEqual(state.get().visitedLocations, route.path);
    assert.ok(state.get().branchHistory.every(branch => branch.permanentlyMissedContent.length === 0));
    assert.equal(investigation.enter("police").ok, true, "Previously visited locations remain accessible.");
  }
});

test("ending preview follows the evaluator candidate and never changes the ending into a player selection", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const evidence = createEvidenceSystem(state);
  const conduct = createInvestigationConductSystem(state, data.evidence);
  const endings = createEndingSystem(data.endings, state, data.evidence);
  assert.equal(endings.preview().ok, false);
  evidence.discover("TES-004", "test");
  conduct.act("request-assessment");
  conduct.act("assessment-primary");
  const preview = endings.preview();
  assert.equal(preview.ok, true);
  assert.equal(preview.endingId, "silent-ward");
  assert.equal(state.get().endingPlayback.status, "PREVIEW");
  assert.equal(state.get().currentScreen, "ending");
  assert.equal(state.get().endingReview.selectedEnding, null);
  assert.equal(endings.select("final-verdict").ok, false);
  assert.equal(data.evidence.find(item => item.id === "TES-004").legalUse, "LIMITED CONTEXT ONLY; NEVER PROOF OF GUILT");
});

test("timeline unlocks through discovered records and sorts by event time, not registry ID", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const timeline = createTimelineSystem(data.timeline);
  const initial = timeline.visibleEvents(state.get());
  assert.ok(initial.some(event => event.id === "TL-24"));
  assert.ok(!initial.some(event => event.id === "TL-17"));
  const board = createDeductionSystem(state, data.evidence, data.characters, data.timeline.events);
  assert.equal(board.addNode("timeline", "TL-17").ok, false);
  state.update(snapshot => snapshot.discoveredEvidence.push("DIG-004"));
  const withTerminal = timeline.visibleEvents(state.get());
  assert.ok(withTerminal.some(event => event.id === "TL-17"));
  assert.ok(board.addNode("timeline", "TL-17").ok);
  const chronology = timeline.events.map(event => event.id);
  assert.ok(chronology.indexOf("TL-36") < chronology.indexOf("TL-35"), "11:05 scene-image review precedes 14:20 clock review.");
});

test("clock calibration stays hidden until all approved time-anchor references are discovered", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const timeline = createTimelineSystem(data.timeline);
  state.update(snapshot => { snapshot.discoveredEvidence = ["DIG-001", "DIG-002", "DIG-003"]; });
  assert.ok(!timeline.visibleEvents(state.get()).some(event => event.id === "TL-35"));
  state.update(snapshot => snapshot.discoveredEvidence.push("FOR-003"));
  assert.ok(timeline.visibleEvents(state.get()).some(event => event.id === "TL-35"));
});

test("versioned saves restore safely and incompatible data is preserved", () => {
  const backing = memoryStorage();
  const storage = createStorage(backing, "test-save");
  const state = createGameState(createInitialState(), storage);
  state.visitLocation("lab");
  assert.equal(state.save().ok, true);
  const resumed = createGameState(createInitialState(), storage);
  assert.deepEqual(resumed.hydrate(), { status:"RESTORED" });
  assert.equal(resumed.get().currentLocation, "lab");
  backing.setItem("test-save", "{not-json");
  assert.equal(storage.load().status, "CORRUPT_OR_UNAVAILABLE");
  backing.setItem("test-save", JSON.stringify({ version:99, state:{} }));
  assert.equal(storage.load().status, "INCOMPATIBLE");
  backing.setItem("test-save", JSON.stringify({ version:1, state:{ schemaVersion:99 } }));
  assert.deepEqual(resumed.hydrate(), { status:"INCOMPATIBLE", preserved:true });
  assert.equal(resumed.get().currentLocation, "lab");
});

test("schema version 1 saves receive safe defaults for branching and ending playback state", () => {
  const backing = memoryStorage();
  const storage = createStorage(backing, "legacy-save");
  const legacy = createInitialState();
  delete legacy.currentAct;
  delete legacy.branchHistory;
  delete legacy.decisionHistory;
  delete legacy.openQuestions;
  delete legacy.endingPlayback;
  delete legacy.tutorial;
  backing.setItem("legacy-save", JSON.stringify({ version:1, state:legacy }));
  const resumed = createGameState(createInitialState(), storage);
  assert.deepEqual(resumed.hydrate(), { status:"RESTORED" });
  assert.equal(resumed.get().currentAct, "act-1");
  assert.deepEqual(resumed.get().branchHistory, []);
  assert.deepEqual(resumed.get().decisionHistory, []);
  assert.deepEqual(resumed.get().openQuestions, []);
  assert.equal(resumed.get().endingPlayback.status, "NONE");
  assert.equal(resumed.get().tutorial.firstRunEligible, false, "A returning player with a legacy save is not interrupted by the first-run tutorial.");
  assert.equal(resumed.get().tutorial.autoTriggersEnabled, false);
});

test("tutorial modules trigger by screen and the safe inspection must be performed by the player", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const tutorial = createTutorialSystem(data.tutorials, state);
  assert.equal(tutorial.snapshot().firstRunEligible, true);
  assert.equal(tutorial.startFirstRun().ok, true);
  assert.equal(tutorial.advance().ok, true);
  assert.equal(tutorial.advance().ok, true);
  assert.deepEqual(tutorial.advance(), { ok:true, completed:true, returnScreen:null });
  assert.equal(tutorial.snapshot().firstRunEligible, false);
  assert.equal(tutorial.snapshot().autoTriggersEnabled, true);

  assert.equal(tutorial.onScreenEntered("evidence").ok, true);
  assert.equal(tutorial.snapshot().activeModule, "evidence-archive");
  tutorial.close("test");
  assert.equal(tutorial.onScreenEntered("investigation").ok, true);
  assert.equal(tutorial.snapshot().activeModule, "investigation");
  assert.equal(tutorial.advance().ok, true);
  assert.equal(tutorial.advance().ok, false, "The safe hotspot step cannot be advanced without player inspection.");
  assert.equal(tutorial.recordAction("safe-case-inspection").ok, true);
  assert.equal(tutorial.snapshot().modules.investigation.safeCaseInspected, true);
  assert.equal(tutorial.snapshot().modules.investigation.stepIndex, 2);
  assert.deepEqual(tutorial.advance(), { ok:true, completed:true, returnScreen:null });
  assert.equal(state.get().discoveredEvidence.length, 0);
});

test("tutorial deduction practice is isolated from case evidence, board, conduct, and endings", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const tutorial = createTutorialSystem(data.tutorials, state);
  const endings = createEndingSystem(data.endings, state, data.evidence);
  const before = state.get();
  const beforeEnding = endings.evaluate();
  assert.equal(tutorial.startModule("deduction-board").ok, true);
  assert.equal(tutorial.advance().ok, true);
  assert.equal(tutorial.snapshot().modules["deduction-board"].stepIndex, 1);
  assert.equal(tutorial.advance().ok, false, "The tutorial cannot complete before the practice is submitted.");
  assert.equal(tutorial.submitPractice("CONTRADICTS", "These notes disagree.").ok, false);
  const practiced = tutorial.submitPractice("CORROBORATES", "Both fictional notes list the window as closed at 09:00.");
  assert.equal(practiced.ok, true);
  assert.equal(tutorial.advance().ok, true);
  assert.deepEqual(tutorial.advance(), { ok:true, completed:true, returnScreen:null });
  const after = state.get();
  assert.deepEqual(after.discoveredEvidence, before.discoveredEvidence);
  assert.deepEqual(after.analyzedEvidence, before.analyzedEvidence);
  assert.deepEqual(after.connectedEvidence, before.connectedEvidence);
  assert.deepEqual(after.board, before.board);
  assert.deepEqual(after.conduct, before.conduct);
  assert.deepEqual(after.endingReview, before.endingReview);
  assert.deepEqual(endings.evaluate(), beforeEnding);
  assert.ok(!data.evidence.some(item => item.id.startsWith("PRACTICE-")));
  assert.equal(tutorial.snapshot().practice.status, "COMPLETED");
});

test("tutorial reset changes tutorial progress only and tutorial save fields survive hydration", async () => {
  const data = await dataBundle();
  const backing = memoryStorage();
  const storage = createStorage(backing, "tutorial-save");
  const initial = createInitialState();
  const state = createGameState(initial, storage);
  state.update(snapshot => {
    snapshot.currentLocation = "lab";
    snapshot.discoveredEvidence = ["DIG-004"];
    snapshot.board.nodes = [{ id:"case-node", type:"evidence", ref:"DIG-004", label:"DIG-004" }];
    snapshot.tutorial.activeModule = "timeline";
    snapshot.tutorial.modules.timeline.status = "IN_PROGRESS";
    snapshot.tutorial.modules.timeline.stepIndex = 2;
    snapshot.tutorial.globalStatus = "IN_PROGRESS";
  });
  assert.equal(state.save().ok, true);
  const resumed = createGameState(createInitialState(), storage);
  assert.deepEqual(resumed.hydrate(), { status:"RESTORED" });
  assert.equal(resumed.get().tutorial.activeModule, "timeline");
  assert.equal(resumed.get().tutorial.modules.timeline.stepIndex, 2);
  const beforeReset = resumed.get();
  const tutorial = createTutorialSystem(data.tutorials, resumed);
  assert.equal(tutorial.reset().ok, true);
  const afterReset = resumed.get();
  const caseState = snapshot => Object.fromEntries(Object.entries(snapshot).filter(([key]) => !["tutorial", "actions", "lastSavedAt"].includes(key)));
  assert.deepEqual(caseState(afterReset), caseState(beforeReset), "Tutorial reset must preserve every case, decision, ending, and settings field.");
  assert.equal(afterReset.tutorial.modules.timeline.status, "NOT_STARTED");
});

test("tutorial replay tracks returnScreen, restarts skipped guides at step 0, and CSS defines core UI classes", async () => {
  const { readFile } = await import("node:fs/promises");
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const tutorial = createTutorialSystem(data.tutorials, state);
  assert.equal(tutorial.startModule("timeline", "help").ok, true);
  assert.equal(tutorial.advance().ok, true);
  assert.equal(tutorial.snapshot().modules.timeline.stepIndex, 1);
  assert.deepEqual(tutorial.close("ESCAPE"), { ok:true, returnScreen:"help" });
  assert.equal(tutorial.snapshot().modules.timeline.status, "SKIPPED");
  assert.equal(tutorial.snapshot().activeModule, null);
  assert.equal(tutorial.startModule("timeline", "help").ok, true);
  assert.equal(tutorial.snapshot().modules.timeline.stepIndex, 0);

  const cssFiles = ["reset.css", "variables.css", "typography.css", "layout.css", "components.css", "responsive.css"];
  const cssText = (await Promise.all(cssFiles.map(file => readFile(new URL("../css/" + file, import.meta.url), "utf8")))).join("\n");
  for (const className of [
    "button", "button-primary", "button-quiet", "button-danger", "text-button", "nav-button",
    "status-label", "callout", "select-control", "text-control", "toggle-row", "checkline",
    "record-row", "button-row", "button-stack", "person-strip", "divider", "sr-only",
    "no-results", "tutorial-note", "tutorial-target", "guide-grid", "ending-screen"
  ]) {
    assert.match(cssText, new RegExp("\\." + className + "(?![a-zA-Z0-9_-])"), "Missing CSS rule for ." + className);
  }
});

test("PHASE 08A Route A and Route B allow Final Verdict without DIG-002 or TES-002", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const routeIds = [
    "FOR-001", "PHY-001", "FOR-002",
    "DIG-001", "DIG-003", "FOR-003", "DIG-004",
    "HID-001", "DIG-005",
    "DOC-001", "HID-002",
    "TES-001",
    "AUD-001", "AUD-002", "DIG-006", "FOR-004",
    "DOC-003"
  ];
  state.update(snapshot => {
    snapshot.discoveredEvidence = [...routeIds];
    snapshot.analyzedEvidence = [...routeIds];
  });
  const board = createDeductionSystem(state, data.evidence, data.characters, data.timeline.events);
  const nodes = routeIds.map(id => board.addNode("evidence", id, id).node);
  for (let i = 1; i < nodes.length; i++) {
    assert.equal(board.connect(nodes[i - 1].id, nodes[i].id, "CORROBORATES", "Route A+B corroboration").ok, true);
  }
  const conduct = createInvestigationConductSystem(state, data.evidence);
  assert.equal(conduct.act("recognize-audio-source").ok, true);
  assert.equal(conduct.act("identify-clip-as-edited").ok, true);
  state.update(snapshot => {
    snapshot.endingReview.accusedCharacter = "noah";
    snapshot.endingReview.motiveNote = "ECHO responsibility dispute.";
    snapshot.endingReview.processNote = "22:02-22:18 calibrated sequence.";
    snapshot.endingReview.supportEvidence = [...routeIds];
  });
  const endings = createEndingSystem(data.endings, state, data.evidence);
  const evalResult = endings.evaluate();
  assert.equal(evalResult.status, "CANDIDATE");
  assert.equal(evalResult.endingId, "final-verdict");
  assert.equal(evalResult.groups.opportunity, true);
  assert.equal(evalResult.groups.motive, true);
  assert.equal(evalResult.groupDetails.opportunity.matchedRoute, "opportunity-route-a");
  assert.equal(evalResult.groupDetails.motive.matchedRoute, "motive-route-b");
});

test("PHASE 08A six-stage dialogue enforces prerequisite topics and records follow-up choices", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const evidence = createEvidenceSystem(state);
  const narrative = createNarrativeSystem(data.story, state, data.evidence);
  const interviews = createInterrogationSystem(data, evidence, state, narrative);
  assert.equal(interviews.ask("noah", "Memory boundary").ok, false);
  const n01 = interviews.ask("noah", "The night at North Annex");
  assert.equal(n01.ok, true);
  assert.equal(n01.nodeId, "N-01");
  const n02 = interviews.ask("noah", "Memory boundary");
  assert.equal(n02.ok, true);
  const choiceRes = interviews.choose("noah", "Memory boundary", "ask-memory");
  assert.equal(choiceRes.ok, true);
  assert.match(choiceRes.text, /memory gaps separately/i);
});

test("PHASE 10 audio and visuals systems cover all locations, characters, board graph, and endings", async () => {
  const data = await dataBundle();
  const state = createGameState(createInitialState(), createStorage(memoryStorage()));
  const audio = createAudioSystem(state);
  audio.playCue("discover");
  audio.setAmbient(true);
  audio.syncVolume();
  audio.setAmbient(false);

  for (const loc of data.locations) {
    assert.match(sceneArtwork(loc.id), /<svg/);
  }
  for (const char of data.characters) {
    assert.match(characterPortrait(char.id), /<svg/);
  }
  for (const ending of data.endings.endings) {
    assert.match(endingEmblem(ending.id), /<svg/);
  }
  const graph = boardGraphSvg({
    nodes: [
      { id: "n1", type: "evidence", ref: "PHY-001" },
      { id: "n2", type: "character", ref: "noah" }
    ],
    edges: [{ id: "e1", from: "n1", to: "n2", relation: "CORROBORATES", note: "Test link" }]
  }, n => n.ref);
  assert.match(graph, /<svg/);
  assert.match(graph, /<line/);
});
