# THE LAST WITNESS — PHASE 09
## GAME FLOW REPORT

**Status:** Implementation candidate for review. The project remains a source-limited playable prototype, not a certified complete case game.

## Player flow

```text
Main Menu → New Investigation → Opening Brief → Investigation
                                      ↓
     Location / Hotspot ↔ Evidence Archive ↔ Interviews
                   ↔ Timeline ↔ Deduction Board
                                      ↓
                           Final Review Draft
                                      ↓
                    Evaluated Ending Route Preview
                                      ↓
                         Replay / Return to Case
```

The ending screen is opened only after the evaluator reports a candidate route. The player cannot choose an ending from a list. The preview stores its route ID and can be resumed from the versioned save.

## Five-act navigation

| Act | Player-facing function | Current availability rule | Content status |
|---|---|---|---|
| ACT 01 — THE INCIDENT / THE ARREST | Opening case brief, police file, Noah introduction, initial scene investigation | Available from the start | Existing source-derived adaptation; remains marked pending review |
| ACT 02 — THE INVESTIGATION / THE DEAD MAN’S SECRET | ECHO, Voss correspondence, Claire’s copy, ledger leads | Existing `unlockEvidence` list must all be discovered | Design summaries only; DOC-002 remains provenance pending and compromised until verified |
| ACT 03 — THE DEEPER TRUTH / THE BROKEN TESTIMONY | Interviews, account comparisons, psychological assessment boundary | Existing interview evidence list must all be discovered | Dialogue remains authorial draft; TES records are not transcripts |
| ACT 04 — THE RECONSTRUCTION / THE INVISIBLE HAND | Audio-source comparison, time anchors, file reconstruction | Existing audio/digital/calibration list must all be discovered | Audio and digital originals/reports remain absent or unverified |
| ACT 05 — THE FINAL DECISION / THE FINAL RECKONING | Final theory review and source gate | Existing evidence list plus full theory gate | Does not state a legal finding; underlying source gates remain open |

Act summaries can be reviewed in the investigation screen when unlocked and the selected chapter is saved as `currentAct`. Investigative locations themselves remain available in any order and can be revisited. The current all-record act gates are preserved pending approval of essential/supporting classifications; they may still make a background item feel mandatory. This remains an explicit limitation rather than an inferred change to case facts.

## Connected play systems

- **Investigation:** Location visits and hotspot inspections are recorded in the branch history. Inspections reveal only the existing registry references.
- **Evidence archive:** Discovery, analysis, source authenticity, integrity, custody, and legal use remain separate. A related-timeline button filters to events unlocked by the discovered record.
- **Interviews:** Players ask a topic, present a discovered reference in a selected topic context, or save a question as unresolved. Responses remain labeled as draft.
- **Timeline:** Person and record filters can be combined. An unlocked timeline event can be added to the deduction board.
- **Deduction board:** Player-authored evidence, character, and timeline nodes can navigate back to their source view. Relation type and player rationale remain visible.
- **Final review:** The player stores a proposed person, motive, sequence, supporting references, alternative explanation, and procedure concerns. It remains a draft.
- **Decision journal:** Route order, branch choice, ending-relevant conduct, open questions, and ending preview are saved.
- **Ending preview:** Candidate outcome text uses the existing source-derived `outcomePreview`; the view clearly says it is a draft route preview and does not validate evidence or legal process.

## Restart behavior

`RESTART INVESTIGATION` resets case progress, decisions, board, and ending playback, retains player settings, starts at the opening, and writes the new state to the existing save slot. `RETURN TO FINAL REVIEW` returns to the evaluator without selecting a different outcome.

## Outstanding flow limits

- No full production Final Verdict playthrough is possible with the present source records: its existing evaluator requires all current evidence gates, and those sources are not authenticated/admissible.
- Optional-clue classification and replacement routes remain pending PHASE 08A approval. No alternate route has been added.
- The legal records required to show an actual Silent Ward case pause are not supplied. That route remains a preview.
- Act summaries still use the existing all-items unlock lists; the project does not yet have an approved fact-level chapter unlock model.
- The ending visuals are restrained CSS treatments; original scene art, character portraits, audio, and cinematic assets were not supplied or invented.
