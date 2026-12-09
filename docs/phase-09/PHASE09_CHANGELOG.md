# THE LAST WITNESS — PHASE 09
## CHANGELOG

**Date:** 2026-12-05

## Runtime and interaction changes

- `js/state/gameState.js` — added current act, branch history, decision journal, open questions, and ending preview state. Existing save schema stays version 1; old saves receive defaults.
- `js/systems/narrative.js` — added chapter access, branch records, open-question handling, and route summary.
- `js/systems/investigation.js` — records location visits and hotspot inspections; locations remain revisitable.
- `js/systems/interrogation.js` — enforces declared prerequisites, selects the latest discovered matching draft response, supports an explicit evidence/topic context, records exposed contradictions, and logs branch state.
- `js/systems/investigationConduct.js` — links existing ending-related conduct actions to the decision journal without altering evidence records.
- `js/systems/timeline.js` — added filtering by evidence reference.
- `js/systems/endings.js` — added candidate-only preview entry; only `CORROBORATES` links support an inference-group connection, with open contradictory/incomplete relations reported as blockers.
- `js/main.js` — added chapter summary selection, open-question UI, branch/decision journal, archive/timeline/board cross-links, proof-quality review, ending preview, replay flow, and restored reduced-motion styling from saved settings at startup.
- `css/components.css` — added restrained ending treatments, review table styles, decision rows, mobile handling, and explicit reduced-motion setting support.
- `README.md` — updated Phase 09 runtime/testing guidance and approval/source-status boundary.

## Validation changes

- `tests/core-systems.test.mjs` — added route-order, branch-history, context/prerequisite, contradiction-link, ending-preview, and legacy-save tests.
- `scripts/browser-smoke.mjs` — expanded Edge/Chrome smoke coverage for open questions, cross-links, ending previews, replay, reduced-motion persistence, and responsive dimensions.

## New documentation

- `PHASE09_PRE_DEVELOPMENT_AUDIT.md`
- `PHASE09_GAME_FLOW_REPORT.md`
- `PHASE09_BRANCHING_NARRATIVE_REPORT.md`
- `PHASE09_CHARACTER_SYSTEM_REPORT.md`
- `PHASE09_ENDING_IMPLEMENTATION_REPORT.md`
- `PHASE09_SAVE_SYSTEM_REPORT.md`
- `PHASE09_TEST_REPORT.md`
- `PHASE09_FINAL_REVIEW.md`
- This changelog.

## Explicitly unchanged

- No case JSON, evidence registry, timeline source data, historical approval record, or PHASE 08A proposal was modified.
- No alternative evidence path, new witness, original evidence asset, source timestamp, report, or approved dialogue line was added.
- PHASE 08A approvals remain pending and RISK-01 to RISK-05 remain open.
