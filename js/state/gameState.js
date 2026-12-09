import { createStorage } from "../utils/storage.js";
import { createTutorialProgress, normalizeTutorialProgress } from "../systems/tutorial.js";

export function createInitialState() {
  return {
    schemaVersion: 1,
    currentScreen: "menu",
    currentAct: "act-1",
    currentLocation: "police",
    currentCharacter: "noah",
    visitedLocations: [],
    discoveredEvidence: [],
    analyzedEvidence: [],
    connectedEvidence: [],
    readEvidence: [],
    unlockedDialogue: [],
    dialogueHistory: [],
    branchHistory: [],
    decisionHistory: [],
    openQuestions: [],
    endingPlayback: { endingId: null, status: "NONE", viewedAt: null },
    timelineProgress: [],
    board: { nodes: [], edges: [], history: [], undoStack: [] },
    actions: [],
    endingReview: { inferenceStatus: "NOT REVIEWED", procedureStatus: "UNVERIFIED", selectedEnding: null, accusedCharacter: "", motiveNote: "", processNote: "", supportEvidence: [], alternativeExplanation: "", procedureConcerns: "" },
    conduct: { assessmentRequested: false, assessmentPrimary: false, audioAcceptedAsOriginal: false, audioSourceRecognized: false, audioEditedIdentified: false, privateHandoffs: [], concealedEvidence: [], leakedDirection: false, offRecordNoahContact: false, offRecordAccountAccepted: false },
    settings: { subtitles: true, volume: 70, reduceMotion: false, language: "en" },
    tutorial: createTutorialProgress(true),
    lastSavedAt: null
  };
}

function clone(value) { return JSON.parse(JSON.stringify(value)); }

export function createGameState(initial = createInitialState(), storage = createStorage()) {
  let current = clone(initial);
  const listeners = new Set();
  const emit = () => listeners.forEach(listener => listener(clone(current)));
  const recordAction = (type, payload = {}) => {
    current.actions.push({ type, payload: clone(payload), sequence: current.actions.length + 1 });
    if (current.actions.length > 500) current.actions.shift();
  };
  return {
    get() { return clone(current); },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    update(mutator, actionType, payload) {
      const next = clone(current);
      mutator(next);
      current = next;
      if (actionType) recordAction(actionType, payload);
      emit();
      return clone(current);
    },
    navigate(screen) { return this.update(s => { s.currentScreen = screen; }, "NAVIGATE", { screen }); },
    visitLocation(locationId) { return this.update(s => { s.currentLocation = locationId; if (!s.visitedLocations.includes(locationId)) s.visitedLocations.push(locationId); }, "VISIT_LOCATION", { locationId }); },
    setCharacter(characterId) { return this.update(s => { s.currentCharacter = characterId; }, "SELECT_CHARACTER", { characterId }); },
    setSetting(name, value) { return this.update(s => { s.settings[name] = value; }, "SETTING_CHANGED", { name, value }); },
    save() {
      current.lastSavedAt = new Date().toISOString();
      return storage.save(current);
    },
    reset() { current = createInitialState(); emit(); return clone(current); },
    hydrate() {
      const result = storage.load();
      if (result.status === "OK" && result.value.schemaVersion === 1) {
        const base = createInitialState();
        current = {
          ...base,
          ...result.value,
          board: { ...base.board, ...(result.value.board || {}) },
          settings: { ...base.settings, ...(result.value.settings || {}) },
          endingReview: { ...base.endingReview, ...(result.value.endingReview || {}) },
          conduct: { ...base.conduct, ...(result.value.conduct || {}) },
          endingPlayback: { ...base.endingPlayback, ...(result.value.endingPlayback || {}) },
          // Legacy schema-1 saves do not prompt returning players automatically.
          tutorial: normalizeTutorialProgress(result.value.tutorial),
          branchHistory: Array.isArray(result.value.branchHistory) ? result.value.branchHistory : base.branchHistory,
          decisionHistory: Array.isArray(result.value.decisionHistory) ? result.value.decisionHistory : base.decisionHistory,
          openQuestions: Array.isArray(result.value.openQuestions) ? result.value.openQuestions : base.openQuestions
        };
        emit();
        return { status: "RESTORED" };
      }
      if (result.status === "OK") return { status: "INCOMPATIBLE", preserved: true };
      return { status: result.status, preserved: Boolean(result.raw) };
    },
    hasSave() { const result = storage.load(); return result.status === "OK" && result.value.schemaVersion === 1; },
    clearSave() { return storage.clear(); }
  };
}
