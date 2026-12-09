export function assertArray(value, label) {
  if (!Array.isArray(value)) throw new TypeError(label + " must be an array");
  return value;
}

export function assertUniqueIds(records, label) {
  const seen = new Set();
  for (const record of assertArray(records, label)) {
    if (!record || typeof record.id !== "string" || !record.id.trim()) throw new TypeError(label + " contains an item without an id");
    if (seen.has(record.id)) throw new TypeError(label + " contains duplicate id " + record.id);
    seen.add(record.id);
  }
  return records;
}

export function validateDataBundle(bundle) {
  assertUniqueIds(bundle.characters, "characters");
  assertUniqueIds(bundle.locations, "locations");
  assertUniqueIds(bundle.evidence, "evidence");
  assertUniqueIds(bundle.timeline.events, "timeline.events");
  assertUniqueIds(bundle.endings.endings, "endings");
  const evidenceIds = new Set(bundle.evidence.map(item => item.id));
  const characterIds = new Set(bundle.characters.map(item => item.id));
  const eventIds = new Set(bundle.timeline.events.map(item => item.id));
  for (const group of bundle.endings.inferenceGroups) for (const evidenceId of group.evidence) {
    if (!evidenceIds.has(evidenceId)) throw new TypeError("Unknown inference evidence " + evidenceId + " in " + group.id);
  }
  for (const evidenceId of bundle.endings.finalVerdict.requiredAuthenticatedEvidence) {
    if (!evidenceIds.has(evidenceId)) throw new TypeError("Unknown final-verdict evidence " + evidenceId);
  }
  for (const location of bundle.locations) {
    for (const hotspot of location.hotspots) {
      for (const evidenceId of hotspot.evidence) {
        if (!evidenceIds.has(evidenceId)) throw new TypeError("Unknown evidence reference " + evidenceId + " in " + hotspot.id);
      }
    }
  }
  for (const evidence of bundle.evidence) {
    for (const field of ["originalSource","supportingInterpretation","alternativeInterpretation","limitations","discoveryMethod","discoveryCondition","reliability"]) {
      if (typeof evidence[field] !== "string" || !evidence[field].trim()) throw new TypeError(evidence.id + " is missing evidence field " + field);
    }
    for (const characterId of evidence.characters) {
      if (!characterIds.has(characterId)) throw new TypeError("Unknown character reference " + characterId + " in " + evidence.id);
    }
    for (const eventId of evidence.events || []) {
      if (!eventIds.has(eventId)) throw new TypeError("Unknown timeline reference " + eventId + " in " + evidence.id);
    }
  }
  for (const event of bundle.timeline.events) {
    if (!Array.isArray(event.unlockEvidence) || !Array.isArray(event.relatedEvidence) || !Array.isArray(event.relatedStatements)) throw new TypeError("Timeline event " + event.id + " is missing evidence or statement links");
    if (Object.hasOwn(event, "designerTruth")) throw new TypeError("Timeline event " + event.id + " exposes designer-only truth in player data");
    for (const evidenceId of event.relatedEvidence) {
      if (!evidenceIds.has(evidenceId)) throw new TypeError("Unknown related evidence " + evidenceId + " in " + event.id);
    }
    for (const evidenceId of event.unlockEvidence) {
      if (!evidenceIds.has(evidenceId)) throw new TypeError("Unknown unlock evidence " + evidenceId + " in " + event.id);
    }
    if (event.unlockMode && !["ANY", "ALL"].includes(event.unlockMode)) throw new TypeError("Unsupported timeline unlock mode in " + event.id);
  }
  if (bundle.story) {
    for (const act of bundle.story.acts) for (const evidenceId of act.unlockEvidence) {
      if (!evidenceIds.has(evidenceId)) throw new TypeError("Unknown story unlock evidence " + evidenceId + " in " + act.id);
    }
    for (const evidenceId of bundle.story.finalReveal.unlockEvidence) if (!evidenceIds.has(evidenceId)) throw new TypeError("Unknown final story evidence " + evidenceId);
  }
  for (const character of bundle.characters) {
    if (!character.profile || !character.profile.publicIdentity || !character.profile.sourceStatus) throw new TypeError(character.id + " is missing a source-limited character profile");
  }
  if (bundle.dialogues) {
    for (const [characterId, character] of Object.entries(bundle.dialogues.characters)) {
      if (!characterIds.has(characterId)) throw new TypeError("Unknown dialogue character " + characterId);
      for (const topic of character.topics) for (const evidenceId of Object.keys(topic.evidenceResponses || {})) {
        if (!evidenceIds.has(evidenceId)) throw new TypeError("Unknown dialogue evidence " + evidenceId + " in " + characterId);
      }
    }
  }
  if (bundle.tutorials) {
    if (bundle.tutorials.version !== 1) throw new TypeError("Unsupported tutorial data version");
    assertUniqueIds(bundle.tutorials.modules, "tutorials.modules");
    const expectedModules = ["case-introduction", "investigation", "evidence-archive", "interrogation", "timeline", "deduction-board", "final-accusation"];
    const tutorialIds = new Set(bundle.tutorials.modules.map(item => item.id));
    for (const id of expectedModules) if (!tutorialIds.has(id)) throw new TypeError("Missing tutorial module " + id);
    for (const module of bundle.tutorials.modules) {
      if (!module.title || !module.title.en || !module.title.zh || !Array.isArray(module.steps) || !module.steps.length) throw new TypeError("Tutorial module " + module.id + " is missing localized content");
      for (const step of module.steps) if (!step.text || !step.text.en || !step.text.zh) throw new TypeError("Tutorial step in " + module.id + " is missing localized text");
    }
    const practiceIds = (bundle.tutorials.practice?.records || []).map(item => item.id);
    if (practiceIds.some(id => evidenceIds.has(id))) throw new TypeError("Tutorial practice material must not enter the case evidence registry");
    const safePoint = bundle.locations.find(item => item.id === "police")?.hotspots.find(item => item.id === "case-board");
    if (!safePoint || safePoint.evidence.length !== 0) throw new TypeError("The safe investigation tutorial point must remain unlinked to case evidence");
  }
  return true;
}
