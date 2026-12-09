export function createInvestigationConductSystem(state, evidenceData, narrative = null) {
  const knownEvidence = new Set(evidenceData.map(item => item.id));
  const discovered = id => state.get().discoveredEvidence.includes(id);
  const record = (type, payload = {}) => state.update(snapshot => {
    const conduct = snapshot.conduct;
    if (type === "request-assessment") conduct.assessmentRequested = true;
    if (type === "assessment-primary") conduct.assessmentPrimary = true;
    if (type === "private-handoff" && !conduct.privateHandoffs.includes(payload.evidenceId)) conduct.privateHandoffs.push(payload.evidenceId);
    if (type === "conceal-evidence" && !conduct.concealedEvidence.includes(payload.evidenceId)) conduct.concealedEvidence.push(payload.evidenceId);
    if (type === "leak-direction") conduct.leakedDirection = true;
    if (type === "off-record-noah-contact") conduct.offRecordNoahContact = true;
    if (type === "accept-off-record-account") conduct.offRecordAccountAccepted = true;
    if (type === "reject-off-record-account") conduct.offRecordAccountAccepted = false;
    if (type === "accept-clip-as-original") conduct.audioAcceptedAsOriginal = true;
    if (type === "recognize-audio-source") conduct.audioSourceRecognized = true;
    if (type === "identify-clip-as-edited") conduct.audioEditedIdentified = true;
  }, "INVESTIGATION_CONDUCT", { type, ...payload });

  return {
    snapshot() { return state.get().conduct; },
    act(type, payload = {}) {
      const current = state.get().conduct;
      if (type === "request-assessment") {
        if (!discovered("TES-004")) return { ok:false, reason:"The assessment record has not been discovered." };
        if (current.assessmentRequested) return { ok:false, reason:"Assessment request already recorded." };
      } else if (type === "assessment-primary") {
        if (!discovered("TES-004") || !current.assessmentRequested) return { ok:false, reason:"Review TES-004 and record an assessment request first." };
        if (current.assessmentPrimary) return { ok:false, reason:"This case interpretation is already recorded." };
      } else if (type === "private-handoff" || type === "conceal-evidence") {
        if (!knownEvidence.has(payload.evidenceId) || !discovered(payload.evidenceId)) return { ok:false, reason:"Only discovered evidence references can be handled." };
        const collection = type === "private-handoff" ? current.privateHandoffs : current.concealedEvidence;
        if (collection.includes(payload.evidenceId)) return { ok:false, reason:"This handling action is already recorded." };
      } else if (type === "leak-direction") {
        if (current.leakedDirection) return { ok:false, reason:"This disclosure is already recorded." };
      } else if (type === "off-record-noah-contact") {
        if (current.offRecordNoahContact) return { ok:false, reason:"The off-record contact is already recorded." };
      } else if (type === "accept-off-record-account") {
        if (!current.offRecordNoahContact) return { ok:false, reason:"Record the unrecorded contact before deciding whether to rely on Noah’s account." };
        if (current.offRecordAccountAccepted) return { ok:false, reason:"This interpretation is already recorded." };
      } else if (type === "reject-off-record-account") {
        if (!current.offRecordNoahContact) return { ok:false, reason:"No unrecorded contact is on file." };
        if (!current.offRecordAccountAccepted) return { ok:false, reason:"Noah’s unrecorded account has not been accepted." };
      } else if (type === "accept-clip-as-original") {
        if (!discovered("AUD-001")) return { ok:false, reason:"The submitted clip record has not been discovered." };
        if (current.audioAcceptedAsOriginal) return { ok:false, reason:"This interpretation is already recorded." };
      } else if (type === "recognize-audio-source") {
        const comparisonSet = ["AUD-001", "AUD-002", "DIG-006", "FOR-004"];
        if (!comparisonSet.every(discovered)) return { ok:false, reason:"Review the clip, notified source recording, export record, and comparison report references first." };
        if (current.audioSourceRecognized) return { ok:false, reason:"The audio-source comparison has already been recorded." };
      } else if (type === "identify-clip-as-edited") {
        if (!current.audioSourceRecognized) return { ok:false, reason:"Review the available source-comparison references before identifying the submitted clip." };
        if (current.audioEditedIdentified) return { ok:false, reason:"The edited-clip interpretation is already recorded." };
      } else return { ok:false, reason:"Unsupported conduct action." };
      record(type, payload);
      const endingImpact = new Set([
        "request-assessment", "assessment-primary", "private-handoff", "conceal-evidence",
        "leak-direction", "off-record-noah-contact", "accept-off-record-account",
        "reject-off-record-account", "accept-clip-as-original", "recognize-audio-source", "identify-clip-as-edited"
      ]).has(type);
      const requiredEvidence = {
        "request-assessment":["TES-004"],
        "assessment-primary":["TES-004"],
        "accept-clip-as-original":["AUD-001"],
        "recognize-audio-source":["AUD-001", "AUD-002", "DIG-006", "FOR-004"],
        "identify-clip-as-edited":["AUD-001", "AUD-002", "DIG-006", "FOR-004"]
      }[type] || (payload.evidenceId ? [payload.evidenceId] : []);
      if (narrative) narrative.recordChoice({
        branchId:"conduct:" + type,
        trigger:"player selected a case-handling action",
        requiredState:{ discoveredEvidence:requiredEvidence },
        availableChoices:["record-selected-action", "return-to-investigation"],
        choiceId:type,
        resultingStateChanges:{ conductAction:type, evidenceReference:payload.evidenceId || null },
        newlyAvailableContent:[],
        permanentlyMissedContent:[],
        endingImpact,
        result:"Player conduct flag recorded; the referenced source record was not changed."
      });
      return { ok:true, conduct:state.get().conduct, endingImpact, note:"This updates the player's conduct record only. It does not modify an original evidence item." };
    }
  };
}
