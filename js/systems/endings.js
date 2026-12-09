function evidenceLine(id) {
  if (id === "HID-001" || id === "DIG-005") return "drive";
  if (id === "AUD-001" || id === "AUD-002" || id === "DIG-006" || id === "FOR-004") return "audio";
  if (id === "DIG-002" || id === "DIG-003" || id === "FOR-003") return "camera";
  if (id === "DIG-004" || id === "DIG-001") return "digital-action";
  if (id === "DOC-001" || id === "DOC-002" || id === "HID-002" || id === "TES-002") return "motive-record";
  if (id.startsWith("PHY-") || id.startsWith("FOR-")) return "homicide";
  return "case-record";
}

function evaluateRoute(evidenceList, board, snapshot, nodeById, componentByNode) {
  const nodes = board.nodes.filter(node => node.type === "evidence" && evidenceList.includes(node.ref));
  const components = new Set(nodes.map(node => componentByNode.get(node.id)));
  const allDiscoveredAndReviewed = evidenceList.every(id => snapshot.discoveredEvidence.includes(id) && snapshot.analyzedEvidence.includes(id));
  const hasOpenContradiction = board.edges.some(edge => ["CONTRADICTS", "EXCLUDES", "INCOMPLETE"].includes(edge.relation)
    && [edge.from, edge.to].some(nodeId => {
      const node = nodeById.get(nodeId);
      return node && node.type === "evidence" && evidenceList.includes(node.ref);
    }));
  const complete = allDiscoveredAndReviewed && nodes.length === evidenceList.length && components.size === 1 && !components.has(undefined) && !hasOpenContradiction;
  const reason = hasOpenContradiction
    ? "Resolve or overturn a contradiction/exclusion involving this proof group."
    : !allDiscoveredAndReviewed
      ? "Every listed record in the chosen route must be discovered and reviewed before this group can be assessed."
      : nodes.length !== evidenceList.length
        ? "Add each required record in your chosen route as a player node."
        : components.size !== 1 || components.has(undefined)
          ? "Connect the records with player-authored CORROBORATES links and an explanation."
          : "Player-authored corroboration links are complete for this route.";
  return { complete, reason, evidence: evidenceList };
}

function connectedEvidenceGroups(board, snapshot, rules) {
  const nodeById = new Map(board.nodes.map(node => [node.id, node]));
  const eligibleEdges = board.edges.filter(edge => edge.relation === "CORROBORATES");
  const adjacency = new Map(board.nodes.map(node => [node.id, new Set()]));
  for (const edge of eligibleEdges) {
    if (!adjacency.has(edge.from) || !adjacency.has(edge.to)) continue;
    adjacency.get(edge.from).add(edge.to);
    adjacency.get(edge.to).add(edge.from);
  }
  const componentByNode = new Map();
  let componentId = 0;
  for (const node of board.nodes) {
    if (componentByNode.has(node.id)) continue;
    const stack = [node.id];
    componentByNode.set(node.id, componentId);
    while (stack.length) {
      const current = stack.pop();
      for (const next of adjacency.get(current) || []) {
        if (!componentByNode.has(next)) {
          componentByNode.set(next, componentId);
          stack.push(next);
        }
      }
    }
    componentId += 1;
  }
  const details = Object.fromEntries(rules.inferenceGroups.map(group => {
    const routes = Array.isArray(group.routes) && group.routes.length
      ? group.routes
      : [{ id: group.id + "-default", label: group.id, evidence: group.evidence }];
    const evaluations = routes.map(route => ({
      route,
      ...evaluateRoute(route.evidence, board, snapshot, nodeById, componentByNode)
    }));
    const matched = evaluations.find(item => item.complete);
    const best = matched || evaluations[0];
    return [group.id, {
      complete: Boolean(matched),
      reason: matched
        ? (routes.length > 1 ? `Route satisfied (${matched.route.label}).` : matched.reason)
        : best.reason,
      matchedRoute: matched ? matched.route.id : null,
      matchedEvidence: matched ? matched.evidence : group.evidence
    }];
  }));
  return {
    groups: Object.fromEntries(Object.entries(details).map(([id, item]) => [id, item.complete])),
    details
  };
}

function authenticatedAndAdmissible(record) {
  return /^(AUTHENTICATED|VERIFIED|SOURCE VERIFIED)$/i.test(String(record.sourceStatus || "").trim())
    && /^(COMPLETE|INTACT|VERIFIED)$/i.test(String(record.integrity || "").trim())
    && /^(COMPLETE|VERIFIED|AUTHENTICATED)/i.test(String(record.custody || "").trim())
    && /\bADMISSIBLE\b/i.test(String(record.legalUse || ""))
    && !/CONDITIONAL|PENDING|UNVERIFIED/i.test(String(record.legalUse || ""));
}

function hasIndependentOrigins(evidenceIds, evidenceData) {
  const origins = evidenceIds.map(id => {
    const record = evidenceData.find(item => item.id === id);
    return record && record.verifiedSourceOriginId;
  }).filter(Boolean);
  return new Set(origins).size > 1;
}

function damagedLines(conduct) {
  const lines = new Set();
  for (const id of conduct.privateHandoffs || []) lines.add(evidenceLine(id));
  for (const id of conduct.concealedEvidence || []) lines.add(evidenceLine(id));
  if (conduct.audioAcceptedAsOriginal) lines.add("audio");
  if (conduct.offRecordNoahContact) lines.add("statement");
  return [...lines];
}

export function createEndingSystem(endingsData, state, evidenceData) {
  const cards = endingsData.endings;
  const card = id => cards.find(item => item.id === id);
  return {
    cards,
    evaluate() {
      const snapshot = state.get();
      const conduct = snapshot.conduct;
      const groupReview = connectedEvidenceGroups(snapshot.board, snapshot, endingsData);
      const groups = groupReview.groups;
      const groupDetails = groupReview.details;
      const objectiveChainComplete = [groups.homicide, groups.opportunity, groups.drive, groups.statement].every(Boolean);
      const activeGroupEvidence = [...new Set(endingsData.finalVerdict.requiredInferenceGroups.flatMap(id => groupDetails[id]?.matchedEvidence || []))];
      const requiredSupportIds = [...new Set([...endingsData.finalVerdict.requiredAuthenticatedEvidence, ...activeGroupEvidence])];

      const completeTheory = endingsData.finalVerdict.requiredInferenceGroups.every(id => groups[id])
        && snapshot.endingReview.accusedCharacter === "noah"
        && Boolean(String(snapshot.endingReview.motiveNote || "").trim())
        && Boolean(String(snapshot.endingReview.processNote || "").trim())
        && conduct.audioEditedIdentified
        && requiredSupportIds.every(id => snapshot.endingReview.supportEvidence.includes(id));

      const sourceReady = requiredSupportIds
        .every(id => authenticatedAndAdmissible(evidenceData.find(item => item.id === id) || {}))
        && (!endingsData.finalVerdict.requiresNoSingleSourceReliance || endingsData.finalVerdict.requiredInferenceGroups.every(id => {
          const ids = groupDetails[id]?.matchedEvidence || [];
          return ids.length > 0 && hasIndependentOrigins(ids, evidenceData);
        }));

      const distinctMisconduct = [
        (conduct.privateHandoffs || []).length > 0,
        (conduct.concealedEvidence || []).length > 0,
        conduct.leakedDirection,
        conduct.audioAcceptedAsOriginal
      ].filter(Boolean).length;
      const compromisedLines = damagedLines(conduct);
      const noSubstitutes = endingsData.availableSubstituteSources.length === 0;
      const needsAcceptedOffRecord = endingsData.lastWitness.requiresOffRecordAccountAccepted !== false;

      if (distinctMisconduct >= endingsData.lastWitness.minimumDistinctMisconductActions
          && conduct.offRecordNoahContact
          && (!needsAcceptedOffRecord || conduct.offRecordAccountAccepted)
          && (!conduct.audioSourceRecognized || (conduct.audioAcceptedAsOriginal && !conduct.audioEditedIdentified))) {
        return { status:"CANDIDATE", endingId:"last-witness", card:card("last-witness"), reason:"Multiple evidence-control actions were recorded, an off-record Noah contact occurred, Noah’s unrecorded account was accepted, and the clip source remains unresolved or was misrepresented as an original.", groups, groupDetails, compromisedLines, theoryComplete:completeTheory };
      }
      if (snapshot.discoveredEvidence.includes("TES-004")
          && conduct.assessmentRequested
          && conduct.assessmentPrimary
          && !objectiveChainComplete) {
        return { status:"CANDIDATE", endingId:"silent-ward", card:card("silent-ward"), reason:"You requested an evaluation and made it the primary explanation while the objective crime chain remained incomplete. Criminal proceedings are paused pending clinical-legal review.", groups, groupDetails, compromisedLines, theoryComplete:completeTheory };
      }
      if (completeTheory && sourceReady && distinctMisconduct === 0 && !conduct.assessmentPrimary) {
        return { status:"CANDIDATE", endingId:"final-verdict", card:card("final-verdict"), reason:"All required inference groups are corroborated along verified routes, and every supporting source passes authentication, integrity, custody, and admissibility gates.", groups, groupDetails, compromisedLines, theoryComplete:completeTheory };
      }
      if (completeTheory && compromisedLines.length >= endingsData.lostTruth.minimumDistinctDamagedLines && noSubstitutes) {
        return { status:"CANDIDATE", endingId:"lost-truth", card:card("lost-truth"), reason:"You assembled the complete theory, but multiple evidence lines were compromised by mishandling and cannot carry a reliable prosecution.", groups, groupDetails, compromisedLines, theoryComplete:completeTheory };
      }
      if (completeTheory && !sourceReady) {
        return { status:"BLOCKED", pendingEndingId:"final-verdict", reason:"The inference structure is complete, but required sources lack verified authenticity, integrity, custody, admissibility, or independently verified origins across each inference group.", groups, groupDetails, compromisedLines, theoryComplete:completeTheory };
      }
      return { status:"INCOMPLETE", reason:"No ending condition is currently satisfied. Continue the evidence-based investigation; demeanor alone does not determine guilt.", groups, groupDetails, compromisedLines, theoryComplete:completeTheory };
    },
    preview() {
      const result = this.evaluate();
      if (result.status !== "CANDIDATE" || !result.endingId) {
        return { ok:false, status:result.status, reason:"No ending route is currently available for preview." };
      }
      state.update(snapshot => {
        snapshot.endingPlayback = { endingId:result.endingId, status:"PREVIEW", viewedAt:new Date().toISOString() };
        snapshot.currentScreen = "ending";
      }, "ENDING_PREVIEW_OPENED", { endingId:result.endingId });
      return { ok:true, status:"PREVIEW", endingId:result.endingId, card:result.card };
    },
    select() {
      return { ok:false, status:"BLOCKED", reason:"Ending outcomes are determined by accumulated investigation actions and evidence gates, not a final selection button." };
    }
  };
}
