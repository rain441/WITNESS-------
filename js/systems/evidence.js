const ALLOWED = { UNKNOWN: ["DISCOVERED"], DISCOVERED: ["ANALYZED"], ANALYZED: ["CONNECTED"], CONNECTED: [] };

export function createEvidenceSystem(state) {
  const statusOf = (snapshot, id) => snapshot.connectedEvidence.includes(id) ? "CONNECTED" : snapshot.analyzedEvidence.includes(id) ? "ANALYZED" : snapshot.discoveredEvidence.includes(id) ? "DISCOVERED" : "UNKNOWN";
  return {
    status(id) { return statusOf(state.get(), id); },
    discover(id, source = "scene") {
      if (this.status(id) !== "UNKNOWN") return { ok: false, status: this.status(id) };
      state.update(s => { s.discoveredEvidence.push(id); }, "EVIDENCE_DISCOVERED", { id, source });
      return { ok: true, status: "DISCOVERED" };
    },
    analyze(id) {
      const status = this.status(id);
      if (!ALLOWED[status].includes("ANALYZED")) return { ok: false, status };
      state.update(s => { s.analyzedEvidence.push(id); }, "EVIDENCE_ANALYZED", { id });
      return { ok: true, status: "ANALYZED" };
    },
    markConnected(ids) {
      const snapshot = state.get();
      const eligible = ids.filter(id => snapshot.analyzedEvidence.includes(id));
      state.update(s => { for (const id of eligible) if (!s.connectedEvidence.includes(id)) s.connectedEvidence.push(id); }, "EVIDENCE_CONNECTED", { ids: eligible });
      return { ok: eligible.length > 0, ids: eligible, note: "CONNECTED changes inference progress only; it does not alter source authenticity, integrity, custody, or legal status." };
    },
    synchronizeConnections(ids) {
      const snapshot = state.get();
      const eligible = [...new Set(ids)].filter(id => snapshot.analyzedEvidence.includes(id));
      state.update(s => { s.connectedEvidence = eligible; }, "EVIDENCE_CONNECTIONS_SYNCHRONIZED", { ids: eligible });
      return eligible;
    },
    markRead(id) { state.update(s => { if (!s.readEvidence.includes(id)) s.readEvidence.push(id); }, "EVIDENCE_READ", { id }); },
    allowedTransitions: ALLOWED
  };
}
