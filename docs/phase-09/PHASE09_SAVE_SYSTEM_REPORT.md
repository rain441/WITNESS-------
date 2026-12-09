# THE LAST WITNESS — PHASE 09
## SAVE SYSTEM REPORT

**Status:** Additive state extension implemented; schema and storage envelope remain version 1 for compatibility.

## Persisted state

The existing save continues to retain screen/location, visited locations, discovery/review/connection state, interview history, timeline progress, deduction nodes/edges/history, conduct flags, settings, and final-review draft. New saved fields are:

- `currentAct` — selected unlocked chapter summary.
- `branchHistory` — trigger, required state, available choices, selected choice, state changes, content unlock/miss lists, ending impact, and result.
- `decisionHistory` — concise decision journal.
- `openQuestions` — unresolved player questions and linked discovered records.
- `endingPlayback` — route preview ID/status/time.

## Compatibility

No storage envelope or schema version bump was needed. `hydrate()` merges missing fields from `createInitialState()` and safely merges the nested ending playback object. A schema-version-1 save lacking the new keys restores with defaults. Corrupt and incompatible saves remain preserved and are not silently cleared.

Tests cover normal save/restore, legacy version-1 defaults, corrupt JSON, and incompatible schema preservation. Browser smoke verifies that investigation and decision state survive reload.

## Restart behavior

The replay action preserves settings, clears current case progress, starts at the opening screen, and writes the reset case to the established save key. This is a player-requested restart and is not performed automatically when the ending screen opens.

## Limitations

- Browser localStorage remains device/browser-specific; there is no cloud synchronization or export/import flow.
- Browser-private storage restrictions or quota failure can still prevent persistence; the existing UI reports save failure.
- New branch history is bounded to the latest 200 records; the decision journal remains similarly bounded.
