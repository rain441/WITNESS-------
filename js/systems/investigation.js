export function createInvestigationSystem(data, evidenceSystem, state, narrative = null) {
  const findLocation = id => data.locations.find(item => item.id === id);
  return {
    locations() { return data.locations; },
    enter(locationId) {
      if (!findLocation(locationId)) return { ok: false, reason: "Unknown location" };
      state.visitLocation(locationId);
      if (narrative) narrative.recordChoice({
        branchId:"location:" + locationId,
        trigger:"player entered an available investigation location",
        requiredState:{},
        availableChoices:["inspect-hotspot", "visit-another-location", "open-case-tools"],
        choiceId:"visit",
        resultingStateChanges:{ currentLocation:locationId },
        newlyAvailableContent:[],
        permanentlyMissedContent:[],
        endingImpact:false,
        result:"Visit order recorded. Locations remain revisitable; no clue was permanently missed."
      });
      return { ok: true, location: findLocation(locationId) };
    },
    inspect(locationId, hotspotId) {
      const location = findLocation(locationId);
      const hotspot = location && location.hotspots.find(item => item.id === hotspotId);
      if (!hotspot) return { ok: false, reason: "Hotspot is not available in this location" };
      const results = hotspot.evidence.map(id => evidenceSystem.discover(id, "hotspot:" + hotspotId));
      if (narrative) narrative.recordChoice({
        branchId:"hotspot:" + locationId + ":" + hotspotId,
        trigger:"player inspected an available registry hotspot",
        requiredState:{ currentLocation:locationId },
        availableChoices:["inspect-hotspot", "review-evidence", "visit-another-location"],
        choiceId:"inspect",
        resultingStateChanges:{ discoveredEvidence:hotspot.evidence.filter((id, index) => results[index] && results[index].ok) },
        newlyAvailableContent:[],
        permanentlyMissedContent:[],
        endingImpact:false,
        result:"Inspection history recorded; a design summary discovery does not verify its original source."
      });
      return { ok: true, hotspot, results };
    }
  };
}
