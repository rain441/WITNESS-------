# THE LAST WITNESS — PHASE 09
## ENDING IMPLEMENTATION REPORT

**Status:** Existing four evaluator routes are connected to a dedicated ending-preview screen. Route previews are not certified final outcomes.

## Ending presentation

The player can open a preview only when the current evaluator reports a candidate. The evaluator still determines the route; there is no arbitrary ending-selection button. The preview stores `endingId`, `status: PREVIEW`, and playback time. It uses the existing ending title, summary, subtitle, and `outcomePreview`; distinct restrained CSS treatments identify the four route IDs. No music, voice, original art, or evidence media was invented.

The preview screen offers `RESTART INVESTIGATION` and `RETURN TO FINAL REVIEW`. Replay clears case progress and decision state, retains settings, and returns to the opening.

## Current route rules and limits

| Ending | Existing trigger used | PHASE 09 handling | Production status |
|---|---|---|---|
| THE SILENT WARD | TES-004 discovered, assessment requested and made primary, objective chain incomplete | Route preview explicitly says an assessment does not determine guilt/innocence or automatic hospitalization | Legal authorization and actual proceedings-paused records are absent; preview only |
| THE FINAL VERDICT | Complete six inference groups, Noah/motive/process draft, audio interpretation, all listed support items, source/integrity/custody/admissibility and origin gates | No alternative route added; proof groups explain missing corroboration or unresolved contradictions | BLOCKED with current production records; all original sources remain unverified/conditional/absent |
| THE LOST TRUTH | Complete current theory conditions plus multiple compromised lines and current no-substitute condition | Candidate preview retains investigative conclusion/procedural distinction | Synthetic logic fixture passes; source and alternate-source facts are not verified |
| THE LAST WITNESS | Existing conduct thresholds, unrecorded Noah contact and reliance, audio source unresolved/misrepresented | Candidate preview follows conduct history and avoids saying Noah predicted every action | Browser-tested preview; still a source-derived draft sequence |

## Deduction link semantics

Only player-authored `CORROBORATES` edges can connect records for an inference group. `CONTRADICTS`, `EXCLUDES`, or `INCOMPLETE` edges touching a group block that group until the player revises/overturns the link. `CONTEXTUALIZES` does not count as corroboration. The final review displays a reason for each incomplete group. This is a relation-semantics correction; it does not add a new evidence route or alter the evidence registry.

## Approval and source boundaries

- The 19-item evidence list, all six current inference groups, action thresholds, and priority order were not replaced or relaxed.
- The PHASE 08A alternative routes and role classifications remain pending and are not active.
- `availableSubstituteSources` remains empty; the UI does not claim that this proves no substitute exists in the real case.
- A preview does not update evidence source, integrity, custody, or legal fields, does not set `selectedEnding`, and does not claim a court verdict.
- Silent Ward still lacks evidence of lawful authorization/proceedings pause; its final legal sequence remains a blocker.
