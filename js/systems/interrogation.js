export function createInterrogationSystem(data, evidenceSystem, state, narrative = null) {
  const eligible = data.characters.filter(item => item.interviewAllowed);
  const dialogues = data.dialogues.characters || {};
  const branchId = (characterId, topic) => "interview:" + characterId + ":" + String(topic).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const saveEntry = (entry, characterId, topic, extra = {}) => state.update(s => {
    const key = characterId + ":" + topic;
    if (!s.unlockedDialogue.includes(key)) s.unlockedDialogue.push(key);
    const historyEntry = { characterId, topic, type:entry.type, response:entry.response, draft:true, evidenceId:entry.evidenceId || null, evidenceIds:entry.evidenceIds || [], branchId:branchId(characterId, topic), choiceId:entry.choiceId || entry.type, requiredState:entry.requiredState || {}, sourceStatus:data.dialogues.status, ...extra };
    s.dialogueHistory.push(historyEntry);
    if (s.dialogueHistory.length > 200) s.dialogueHistory.splice(0, s.dialogueHistory.length - 200);
  }, "INTERVIEW_ENTRY", { characterId, topic, type:entry.type, evidenceId:entry.evidenceId || null });
  const recordBranch = (characterId, topic, choiceId, requiredState, result) => {
    if (!narrative) return;
    narrative.recordChoice({
      branchId:branchId(characterId, topic),
      trigger:"interview topic opened using current case state",
      requiredState,
      availableChoices:["ask-topic", "present-reference", "mark-unresolved", "return-to-case"],
      choiceId,
      resultingStateChanges:{ dialogueEntryRecorded:true },
      newlyAvailableContent:[],
      permanentlyMissedContent:[],
      endingImpact:false,
      result
    });
  };
  const exposedContradictions = (characterId, snapshot) => {
    const nodeById = new Map(snapshot.board.nodes.map(node => [node.id, node]));
    return snapshot.board.edges.filter(edge => edge.relation === "CONTRADICTS" && [edge.from, edge.to].some(nodeId => {
      const node = nodeById.get(nodeId);
      if (!node) return false;
      if (node.type === "character") return node.ref === characterId;
      if (node.type === "evidence") {
        const item = data.evidence.find(record => record.id === node.ref);
        return Boolean(item && item.relatedCharacters.includes(characterId));
      }
      if (node.type === "timeline") {
        const event = data.timeline.events.find(record => record.id === node.ref);
        return Boolean(event && event.characters.includes(characterId));
      }
      return false;
    })).map(edge => edge.id);
  };
  return {
    characters: eligible,
    canInterview(id) { return eligible.some(item => item.id === id); },
    topics(characterId) {
      const character = dialogues[characterId];
      return character ? character.topics.map(item => item.topic) : [];
    },
    topicDetails(characterId) {
      const character = dialogues[characterId];
      if (!character) return [];
      const snapshot = state.get();
      return character.topics.map(item => {
        const missingEvidence = (item.requiresEvidence || []).filter(id => !snapshot.discoveredEvidence.includes(id));
        const missingTopics = (item.requiresTopics || []).filter(reqTopic => !snapshot.unlockedDialogue.includes(characterId + ":" + reqTopic));
        return {
          nodeId: item.nodeId || "",
          stage: item.stage || "",
          topic: item.topic,
          choices: item.choices || [],
          requiresEvidence: item.requiresEvidence || [],
          requiresTopics: item.requiresTopics || [],
          missingEvidence,
          missingTopics,
          locked: missingEvidence.length > 0 || missingTopics.length > 0,
          asked: snapshot.unlockedDialogue.includes(characterId + ":" + item.topic)
        };
      });
    },
    ask(characterId, topic) {
      if (!this.canInterview(characterId)) return { ok: false, text: "No interview is available for this person." };
      const character = dialogues[characterId];
      const branch = character && character.topics.find(item => item.topic === topic);
      if (!branch) return { ok:false, text:"This topic has no authored branch." };
      const snapshot = state.get();
      const requiredTopics = branch.requiresTopics || [];
      const missingTopics = requiredTopics.filter(reqTopic => !snapshot.unlockedDialogue.includes(characterId + ":" + reqTopic));
      if (missingTopics.length) return { ok:false, text:"Ask the prerequisite topic first: " + missingTopics.join(", "), missingTopics };
      const requiredEvidence = branch.requiresEvidence || [];
      const missingRequired = requiredEvidence.filter(id => !snapshot.discoveredEvidence.includes(id));
      if (missingRequired.length) return { ok:false, text:"This branch is not available until its required record is discovered.", missingEvidence:missingRequired };
      const availableEvidence = [...snapshot.discoveredEvidence].reverse().filter(id => Object.hasOwn(branch.evidenceResponses || {}, id));
      const evidenceId = availableEvidence[0] || null;
      const response = evidenceId ? branch.evidenceResponses[evidenceId] : branch.response;
      const contradictionIds = exposedContradictions(characterId, snapshot);
      const entry = { type:"topic", nodeId:branch.nodeId || null, stage:branch.stage || "", choiceId:evidenceId ? "ask-with-evidence" : "ask-topic", response, evidenceId, evidenceIds:availableEvidence, requiredState:{ discoveredEvidence:requiredEvidence } };
      saveEntry(entry, characterId, topic, { exposedContradictions:contradictionIds, reactionStatus:contradictionIds.length ? "PLAYER CONTRADICTION RECORDED — CHARACTER REACTION TEXT PENDING APPROVAL" : "NO PLAYER CONTRADICTION LINKED" });
      recordBranch(characterId, topic, entry.choiceId, { ...entry.requiredState, exposedContradictions:contradictionIds }, contradictionIds.length ? "Draft answer recorded after a player contradiction link; no truth judgment or source change." : "Draft interview response recorded; evidence status unchanged.");
      return { ok:true, text:response, status:data.dialogues.status, draft:true, nodeId:branch.nodeId || null, stage:branch.stage || "", choices:branch.choices || [], evidenceId, evidenceIds:availableEvidence, exposedContradictions:contradictionIds, branchId:branchId(characterId, topic) };
    },
    choose(characterId, topic, choiceId) {
      if (!this.canInterview(characterId)) return { ok:false, text:"No interview is available for this person." };
      const character = dialogues[characterId];
      const branch = character && character.topics.find(item => item.topic === topic);
      if (!branch) return { ok:false, text:"This topic has no authored branch." };
      const choice = (branch.choices || []).find(item => item.id === choiceId);
      if (!choice) return { ok:false, text:"Follow-up option not found." };
      const contradictionIds = exposedContradictions(characterId, state.get());
      const entry = { type:"choice", nodeId:branch.nodeId || null, stage:branch.stage || "", choiceId:choice.id, response:choice.reply, evidenceId:null, evidenceIds:[], requiredState:{} };
      saveEntry(entry, characterId, topic, { exposedContradictions:contradictionIds, reactionStatus:contradictionIds.length ? "PLAYER CONTRADICTION RECORDED — CHARACTER REACTION TEXT PENDING APPROVAL" : "NO PLAYER CONTRADICTION LINKED" });
      recordBranch(characterId, topic, choice.id, { exposedContradictions:contradictionIds }, "Follow-up question recorded: " + choice.label);
      return { ok:true, text:choice.reply, choiceLabel:choice.label, branchId:branchId(characterId, topic) };
    },
    presentEvidence(characterId, evidenceId, topicId = "") {
      if (!this.canInterview(characterId)) return { ok: false, text: "No interview is available for this person." };
      if (evidenceSystem.status(evidenceId) === "UNKNOWN") return { ok: false, text: "Only discovered evidence can be presented." };
      const character = dialogues[characterId];
      const branch = character && (topicId
        ? character.topics.find(item => item.topic === topicId && item.evidenceResponses && item.evidenceResponses[evidenceId])
        : character.topics.find(item => item.evidenceResponses && item.evidenceResponses[evidenceId]));
      if (topicId && !branch) return { ok:false, text:"This record has no draft response under that topic. Choose another context or use the general reference." };
      const topic = branch ? branch.topic : "Evidence reference";
      const response = branch ? branch.evidenceResponses[evidenceId] : data.dialogues.genericEvidenceResponse;
      const contradictionIds = exposedContradictions(characterId, state.get());
      const entry = { type:"evidence", choiceId:branch ? "present-in-context" : "present-general", response, evidenceId, evidenceIds:[evidenceId], requiredState:{ discoveredEvidence:[evidenceId] } };
      saveEntry(entry, characterId, topic, { exposedContradictions:contradictionIds, reactionStatus:contradictionIds.length ? "PLAYER CONTRADICTION RECORDED — CHARACTER REACTION TEXT PENDING APPROVAL" : "NO PLAYER CONTRADICTION LINKED" });
      recordBranch(characterId, topic, entry.choiceId, { ...entry.requiredState, exposedContradictions:contradictionIds }, contradictionIds.length ? "Draft evidence response recorded after a player contradiction link; no truth judgment or source change." : "Evidence reference presented in interview; source status unchanged.");
      return { ok: true, text: response, draft:true, evidenceId, exposedContradictions:contradictionIds, branchId:branchId(characterId, topic) };
    }
  };
}
