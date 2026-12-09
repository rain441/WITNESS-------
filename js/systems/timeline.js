export function createTimelineSystem(timelineData) {
  const isUnlocked = (event, snapshot) => event.initiallyVisible || (event.unlockEvidence.length > 0
    && (event.unlockMode === "ALL"
      ? event.unlockEvidence.every(id => snapshot.discoveredEvidence.includes(id))
      : event.unlockEvidence.some(id => snapshot.discoveredEvidence.includes(id))));
  const chronological = [...timelineData.events].sort((a, b) => {
    const dateA = (a.date.match(/\d{4}-\d{2}-\d{2}/) || ["9999-99-99"])[0];
    const dateB = (b.date.match(/\d{4}-\d{2}-\d{2}/) || ["9999-99-99"])[0];
    const timeA = (a.designTime.match(/\d{2}:\d{2}/) || ["99:99"])[0];
    const timeB = (b.designTime.match(/\d{2}:\d{2}/) || ["99:99"])[0];
    return (dateA + timeA).localeCompare(dateB + timeB);
  });
  return {
    events: chronological,
    visibleEvents(snapshot) {
      return chronological.filter(event => isUnlocked(event, snapshot));
    },
    dig004Fields() {
      const fields = timelineData.dig004TimeFields;
      return {
        originalTerminalTime: fields.originalTerminalTime,
        serverEventTime: fields.serverEventTime,
        timeZone: fields.timeZone,
        authenticationStatus: fields.authenticationStatus,
        designReferenceTime: fields.designReferenceTime,
        note: fields.note
      };
    },
    byCharacter(characterId, snapshot) {
      return this.visibleEvents(snapshot).filter(event => event.characters.includes(characterId));
    },
    byEvidence(evidenceId, snapshot) {
      return this.visibleEvents(snapshot).filter(event => event.relatedEvidence.includes(evidenceId));
    }
  };
}
