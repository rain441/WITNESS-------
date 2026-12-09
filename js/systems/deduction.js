const RELATIONS = new Set(["CORROBORATES", "CONTRADICTS", "CONTEXTUALIZES", "EXCLUDES", "INCOMPLETE", "OVERTURNED"]);
const copy = value => JSON.parse(JSON.stringify(value));

export function createDeductionSystem(state, evidenceData, characters, timelineEvents) {
  const evidenceIds = new Set(evidenceData.map(item => item.id));
  const characterIds = new Set(characters.map(item => item.id));
  const eventIds = new Set(timelineEvents.map(item => item.id));
  const pushUndo = s => { s.board.undoStack.push(copy({ nodes: s.board.nodes, edges: s.board.edges })); if (s.board.undoStack.length > 50) s.board.undoStack.shift(); };
  const log = (s, type, payload) => { s.board.history.push({ sequence: s.board.history.length + 1, type, payload: copy(payload) }); };
  return {
    relations: [...RELATIONS],
    addNode(type, id, label) {
      const valid = type === "evidence" ? evidenceIds.has(id) : type === "character" ? characterIds.has(id) : type === "timeline" ? eventIds.has(id) : false;
      if (!valid) return { ok: false, reason: "Unknown or unsupported node reference" };
      const snapshot = state.get();
      if (type === "evidence" && !snapshot.discoveredEvidence.includes(id)) return { ok: false, reason: "Undiscovered evidence cannot enter the board" };
      if (type === "timeline") {
        const event = timelineEvents.find(item => item.id === id);
        const visible = event && (event.initiallyVisible || (event.unlockEvidence.length > 0 && (event.unlockMode === "ALL"
          ? event.unlockEvidence.every(evidenceId => snapshot.discoveredEvidence.includes(evidenceId))
          : event.unlockEvidence.some(evidenceId => snapshot.discoveredEvidence.includes(evidenceId)))));
        if (!visible) return { ok:false, reason:"This timeline event has not been unlocked by a discovered record." };
      }
      const current = state.get().board;
      if (current.nodes.some(node => node.type === type && node.ref === id)) return { ok: false, reason: "This node is already on the board" };
      const node = { id: "node-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7), type, ref: id, label: label || id };
      state.update(s => { pushUndo(s); s.board.nodes.push(node); log(s, "NODE_ADDED", node); }, "DEDUCTION_NODE_ADDED", { type, id });
      return { ok: true, node };
    },
    connect(from, to, relation, note) {
      if (from === to || !RELATIONS.has(relation)) return { ok: false, reason: "Choose two different nodes and a supported relation" };
      if (!String(note || "").trim()) return { ok: false, reason: "Add a short explanation for this connection" };
      const board = state.get().board;
      if (!board.nodes.some(node => node.id === from) || !board.nodes.some(node => node.id === to)) return { ok: false, reason: "Both nodes must be on the board" };
      const edge = { id: "edge-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7), from, to, relation, note: String(note).trim(), status: relation };
      state.update(s => { pushUndo(s); s.board.edges.push(edge); log(s, "EDGE_ADDED", edge); }, "DEDUCTION_EDGE_ADDED", { from, to, relation });
      return { ok: true, edge };
    },
    editEdge(edgeId, changes) {
      const existing = state.get().board.edges.find(edge => edge.id === edgeId);
      if (!existing) return { ok: false, reason: "Connection not found" };
      const relation = changes.relation || existing.relation;
      const note = changes.note === undefined ? existing.note : String(changes.note).trim();
      if (!RELATIONS.has(relation) || !note) return { ok: false, reason: "Choose a valid relation and non-empty explanation" };
      state.update(s => { pushUndo(s); const edge = s.board.edges.find(item => item.id === edgeId); edge.relation = relation; edge.status = relation; edge.note = note; log(s, "EDGE_EDITED", edge); }, "DEDUCTION_EDGE_EDITED", { edgeId, relation });
      return { ok: true };
    },
    removeEdge(edgeId) {
      const existing = state.get().board.edges.find(edge => edge.id === edgeId);
      if (!existing) return { ok: false, reason: "Connection not found" };
      state.update(s => { pushUndo(s); s.board.edges = s.board.edges.filter(edge => edge.id !== edgeId); log(s, "EDGE_REMOVED", existing); }, "DEDUCTION_EDGE_REMOVED", { edgeId });
      return { ok: true };
    },
    removeNode(nodeId) {
      const existing = state.get().board.nodes.find(node => node.id === nodeId);
      if (!existing) return { ok: false, reason: "Node not found" };
      state.update(s => { pushUndo(s); s.board.nodes = s.board.nodes.filter(node => node.id !== nodeId); s.board.edges = s.board.edges.filter(edge => edge.from !== nodeId && edge.to !== nodeId); log(s, "NODE_REMOVED", existing); }, "DEDUCTION_NODE_REMOVED", { nodeId });
      return { ok: true };
    },
    undo() {
      const board = state.get().board;
      if (!board.undoStack.length) return { ok: false, reason: "Nothing to undo" };
      state.update(s => { const prior = s.board.undoStack.pop(); s.board.nodes = prior.nodes; s.board.edges = prior.edges; log(s, "UNDO", {}); }, "DEDUCTION_UNDO", {});
      return { ok: true };
    },
    snapshot() { return state.get().board; },
    isKnownReference(type, id) { return type === "evidence" ? evidenceIds.has(id) : type === "character" ? characterIds.has(id) : type === "timeline" && eventIds.has(id); }
  };
}
