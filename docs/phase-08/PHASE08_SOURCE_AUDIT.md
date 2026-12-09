# THE LAST WITNESS — PHASE 08 Source Audit

**Audit date:** 2026-12-02 (Asia/Shanghai)  
**Status:** Read-only source inventory completed before story integration  
**Scope:** Project workspace, supplied consolidated Word source, and the current Phase 07 prototype. This audit records availability and provenance; it does not grant approval or authenticate case evidence.

## Source inventory

| Requested source | Location / version | Exists and completeness | Approval / conflict status | Phase 08 use |
|---|---|---|---|---|
| `THE_LAST_WITNESS_MASTER_DESIGN.md` | Project root and recursive project search | **Missing.** | No version or approval record can be checked. | No content inferred from the absent file. Keep it on the pending-source list. |
| PHASE 01 formal design | `C:\Users\Lenovo\Desktop\Witness.docx`, opening section titled “第一阶段：完整案件故事设计” | Present as part of a consolidated document; no separate PHASE 01 file. Story proposal includes case truth, cast, five acts, reversal, evidence-chain outline, and endings. | The DOCX has no document-level revision number or approval signature. User project history says earlier phases were reviewed; the file itself is not an approval certificate. | Use only facts explicitly stated in the consolidated source. Attribute implementation copy as source-derived, not as a verbatim approved script. |
| PHASE 02 formal timeline | `Witness.docx`, “PHASE 02” section | Present in the consolidated document; no separate file. It has named events and precise design times. | Underlying records are expressly not supplied. The approved chronology is a story-design timeline, not proof that an event occurred at that exact minute. | Preserve design times and show source, precision, dispute, and verification status separately. |
| PHASE 03 formal character relationships | `Witness.docx`, “PHASE 03” section | Present in the consolidated document; no separate file. Includes character and knowledge/relationship information. | No separate version or sign-off artifact. Some requested biography fields and verbatim dialogue are not established. | Use established motives, secrets, and knowledge boundaries. Do not fill absent personal facts as approved canon. |
| PHASE 04 formal evidence architecture | `Witness.docx`, “PHASE 04” section and evidence registry | Present in the consolidated document; no separate file. Registry is a design registry, not a collection of original exhibits. | Underlying images, recordings, logs, reports, hashes, search warrants, and signed custody records are absent. | Use evidence IDs and documented descriptions as source-limited case-file entries. Keep original-source status open. |
| PHASE 05 final logic validation | `Witness.docx`, “PHASE 05 LOGIC VALIDATION REPORT” section | Present in the consolidated document; no separate report file. Contains logic checks, risk items, ending distinctions, and approved-design recommendations. | The text retains historical pending language for VAL-01–03. Later addendum records the three design decisions as approved while their source/procedure evidence remains pending. The addendum does not say that all underlying records are verified. | Use the later addendum for VAL-01–03 state labels. Treat PHASE 05 as the current logic source where it refines the PHASE 01 ending summaries; keep unresolved conditions visible. |
| `PHASE05_APPROVAL_ADDENDUM.md` | [docs/phase-05/PHASE05_APPROVAL_ADDENDUM.md](../phase-05/PHASE05_APPROVAL_ADDENDUM.md), version 0.1 | Present and readable. Records VAL-01, VAL-02, VAL-03. | Design decisions approved; source authentication, monitoring coverage evidence, and formal procedure incorporation retain the exact pending states in the addendum. | Preserve all three labels. No original technical record is promoted by the design approval. |
| Complete evidence registry | `Witness.docx`, PHASE 04 registry; implementation copy `data/game/evidence.json` | Registry exists in the consolidated DOCX. `data/game/evidence.json` is a structured, source-limited implementation index, not an original evidence production. | Original material and complete chain-of-custody documentation are missing. Some Phase 07 cross-references require correction during integration. | Correct metadata and references only where they can be tied to the approved registry/chronology. Mark missing source facts as pending. |
| PHASE 06 visual design | `docs/phase-06/PHASE06_*.md` — 16 documents | All 16 visual/UI/accessibility/risk documents are present. | The Phase 07 directive describes Phase 06 as conditionally passed. No visual redesign is authorized here. | Preserve existing screens, layout, styles, access behavior, and visual boundaries. |
| PHASE 07 source and game data | `index.html`, `css/`, `js/`, `data/game/`, `scripts/`, `tests/`, `package.json` | Present and runnable as an existing modular prototype. Seven JSON case files are present; dialogue JSON explicitly says approved verbatim dialogue was not supplied. | The current user instruction says Phase 07 was tested and accepted. Existing test report is version 0.3; this phase will rerun regression checks without changing the established interaction model. | Add narrative content through data/modules and preserve existing controls and save compatibility where possible. |
| PHASE 07 test report | [docs/testing/PHASE07_TEST_REPORT.md](../testing/PHASE07_TEST_REPORT.md), version 0.3 | Present. Records 11 Node tests and Edge smoke checks from the last implementation run. | Chrome, full keyboard-only, screen-reader, and contrast audits remain not tested there. The current prompt confirms the prototype itself passed user testing. | Use as the regression baseline, then run and report Phase 08 checks separately. |

## Version and content findings

- `Witness.docx` is a consolidated source outside the project directory. Its DOCX properties show created and modified timestamps, but no document-level version or approval marker. Each phase heading is not a substitute for the missing separate approved files.
- The Phase 01 ending summaries are refined by the Phase 05 ending-pressure tests. Where the descriptions differ in detail, PHASE 05 supplies the more specific behavior distinctions and ordering: Last Witness, Silent Ward, Final Verdict, then Lost Truth.
- The DOCX’s PHASE 05 text retains “VAL-01 to VAL-03” as pending approvals. The later addendum does not erase that history; it records approved design decisions and separately open source/procedure gates. Both records must remain visible.
- The current `data/game/timeline.json` stores design chronology, not authenticated device time. The current evidence index likewise stores design summaries, not originals.
- The current `data/game/dialogues.json` is an interaction scaffold. No approved verbatim interview script or full dialogue tree was found in the workspace or identified in the consolidated source.
- Some existing evidence-to-event references do not match the timeline IDs in the consolidated chronology. These are implementation cross-reference errors, not grounds to change story facts; Phase 08 must reconcile them to the existing event descriptions and document any unresolved mapping.
- Original photographs, recordings, transcripts, forensic reports, digital exports, monitor coverage maps, authentication materials, search records, hashes, and signed custody logs were not found in the project workspace.

## Items that can be integrated now

- The established case background, killer, motive, murder sequence, data-drive disappearance, named characters, secrets, five-act progression, psychological reversal, and four-ending meanings from the consolidated source.
- Existing PHASE 04 Evidence IDs and their documented surface/actual meanings, with all evidence provenance and legal status left at the current pending or conditional state.
- The named PHASE 02 design events and exact story times, while labeling exact designer chronology separately from evidence-supported time.
- PHASE 06 visual constraints and PHASE 07 interaction framework.
- PHASE 05 ending priority and behavior distinctions, subject to the pending confirmations below; no extra ending route is added.

## Pending-source and confirmation list

1. Supply the separate master design and separate approved PHASE 01–05 files if those controlled copies supersede the consolidated DOCX.
2. Confirm whether Phase 08 may author new interview prose as an explicitly labeled **draft for approval**. No dialogue in the current project is an approved verbatim line.
3. Provide the original evidence assets and source/authentication records. Until then, game evidence remains a clearly marked design summary or illustrative placeholder and cannot support a “legally complete” ending in the running data.
4. Clarify the exact source-to-event mappings for any registry row that is not directly resolvable from the consolidated timeline. Known mismatches are listed in `PHASE08_TIMELINE_VALIDATION.md`.
5. Keep VAL-01 and VAL-02 source gates open and RISK-01 through RISK-05 open unless their underlying supporting materials are supplied and separately reviewed.

This audit does not change any approval state and does not claim that the consolidated design document or its evidence summaries are original case evidence.

## Phase 08 implementation follow-up — 2026-12-02

- The consolidated `Witness.docx` and PHASE05 addendum remain unchanged. No new approval status is inferred from implementation.
- The data layer now contains 25 source-limited evidence registry records, 38 design chronology events, five character profiles, five act summaries, 16 interview topics, and four ending previews. Story, interview, and ending prose is labelled as source-derived authorial draft where it is not verbatim in the source.
- Existing mismatched evidence/event references were reconciled against the consolidated chronology and are labelled as design cross-references. Their underlying event records remain unauthenticated.
- `DIG-004` retains blank original terminal time, server event time, and time zone fields; its design reference remains 22:06 only.
- Dialogue is still not approved verbatim material. Original case images, audio, logs, reports, search authority, custody records, and source authentication remain absent. VAL-01/02 and RISK-01–05 remain open.
- PHASE07 interaction structure and save schema were retained. The Phase08 changes add case data and content branches; they do not rewrite PHASE06 screen specifications or approval records.
