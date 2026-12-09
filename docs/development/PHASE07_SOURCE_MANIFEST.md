# PHASE 07 Source Manifest

**Version:** 0.2 — source and ending-rule verification
**Status:** Source inventory; no approval states changed

## Files found

| Source | Workspace location | Use in this implementation | Limitation |
|---|---|---|---|
| Consolidated story and PHASE 01–05 material | `C:/Users/Lenovo/Desktop/Witness.docx` | Sole available narrative source. The game's JSON records are source-limited summaries extracted from this file. | It is not present inside the project directory, and its evidence appendices are design descriptions rather than supplied original evidence assets. |
| PHASE 05 approval addendum | `docs/phase-05/PHASE05_APPROVAL_ADDENDUM.md` | Preserves the three later design decisions and their pending source/procedure states. | Does not authenticate underlying material. |
| PHASE 06 design set | `docs/phase-06/PHASE06_*.md` | Interface, typography, color, accessibility, risk and asset boundaries. | Design specifications do not provide original case evidence or finished art/audio assets. |
| Pre-implementation backup | `backups/phase-07/pre-implementation/` | Preserved files that existed before replacing the root landing page. | Backup is a safety copy, not a narrative source. |

## Missing formal project files

- `THE_LAST_WITNESS_MASTER_DESIGN.md` is not present.
- Separate approved PHASE 01, PHASE 02, PHASE 03, PHASE 04, and PHASE 05 source files are not present in the workspace.
- The PHASE 05 final validation/repair record is not present as a separate file. The consolidated DOCX contains validation material and its historical pending entries; those are not rewritten here.
- The PHASE 05 ending-condition material is present in the consolidated `Witness.docx` (four-ending design and ending-pressure-test section), although it is not present as a separate project file. The prototype implements those documented behavior conditions. The FINAL VERDICT source-authentication gate remains blocked by absent original records.
- Original evidence photographs, audio, transcripts, forensic reports, server and access logs, camera footage, hashes, signed custody records, and search records are absent.

## Approval-state preservation

The separate approval addendum continues to state:

- VAL-01: DESIGN DECISION APPROVED — SOURCE AUTHENTICATION PENDING.
- VAL-02: DESIGN DECISION APPROVED — COVERAGE EVIDENCE PENDING.
- VAL-03: DESIGN DECISION APPROVED — FORMAL SPECIFICATION TO BE INCORPORATED.

This implementation does not change those values or the historical PHASE 05 text in the DOCX. DIG-004 raw time, server event time, time zone, and authentication are kept distinct and unverified in the application. A player's review of audio references records an interpretation only; it does not authenticate AUD-001, AUD-002, DIG-006, or FOR-004.

## Evidence presentation rule

Every evidence detail uses the visible label `ILLUSTRATIVE MOCKUP — NOT ORIGINAL EVIDENCE` / `示意材料 — 非案件原始证据`. Text is described as an approved design summary, not an original document, quotation, log, or report. The existing city SVG is used only as atmospheric background art.
