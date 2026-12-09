# THE LAST WITNESS — PHASE 09
## BRANCHING NARRATIVE REPORT

**Status:** Generic branch/state infrastructure implemented. Case-specific alternative routes and unapproved prose remain pending.

## Branch record contract

Each saved branch-history entry contains:

- `branchId`
- `trigger`
- `requiredState`
- `availableChoices`
- `choiceId`
- `resultingStateChanges`
- `newlyAvailableContent`
- `permanentlyMissedContent`
- `endingImpact`
- `result`

The system maintains a bounded history. The player-facing decision journal shows the latest actions and whether the existing evaluator uses the action. It does not imply that any record is authenticated.

## Implemented branch families

| Branch family | Trigger / choices | State and content effect | Ending effect |
|---|---|---|---|
| Location visit | Player enters any known location; revisit is allowed | Visit order is recorded; no content is permanently missed | None |
| Hotspot inspection | Player inspects a location hotspot | Existing evidence IDs can change from UNKNOWN to DISCOVERED; source fields remain unchanged | None by itself |
| Interview topic | Player selects one of the existing character topics | The latest discovered evidence matching that topic’s response map selects the associated draft response; question and response are logged | None by itself |
| Evidence presentation | Player selects a discovered record and a topic context (or general reference) | Exact topic/evidence response is used where present; an unsupported pairing returns a neutral system message | None by itself |
| Open question | Player chooses `MARK UNRESOLVED` | Question is saved; a discovered record may be attached for review, changing only the journal status to UNDER REVIEW | None |
| Case-handling conduct | Player chooses one of the existing assessment/audio/handoff/concealment/leak/off-record actions | Existing conduct flags plus decision history are saved; no source record is changed | Yes where the existing PHASE 05 evaluator already reads that action |
| Act-summary review | Player opens an unlocked chapter summary | `currentAct` is saved; no case fact changes | None |

## Route order and character reactions

Interview response selection now uses actual evidence discovery order among the records mapped to the selected topic. Reopening a topic after finding a related record can therefore create a different branch record and a different existing draft response. The record also captures which draft references were available and whether the player has already placed a `CONTRADICTS` edge involving that character’s related evidence.

When such a contradiction is on the board, the interface states that no approved character reaction exists for that comparison. It does not invent a new reaction line. The existing draft remains explicitly draft, and the relation remains a player hypothesis.

## Optional and missed content

No currently implemented branch permanently removes content: locations can be revisited, and `permanentlyMissedContent` remains empty. The game does not invent a time-limited scene or penalty. The evidence-role matrix and alternative routes in `docs/phase-08a/` remain pending; consequently, the system does not label particular records ESSENTIAL or OPTIONAL and does not use an unapproved substitute to clear a proof gate.

## Branching limitations

- Existing interview prose is still marked `AUTHORIAL DRAFT — PENDING USER REVIEW`; no line was promoted to approved dialogue.
- No branch creates new story facts. Unlocks remain limited to already-present story, evidence, and timeline references.
- Investigation-order-specific *new dialogue* is not authored. Order currently affects which existing evidence-specific draft is selected and the saved branch context.
- Act summaries retain existing evidence conjunctions until fact-level required/optional classifications are approved.
- Ending-related behavior remains governed by the existing ending evaluator. This phase does not add a new evidence route or lower source requirements.
