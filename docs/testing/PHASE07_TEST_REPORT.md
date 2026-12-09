# PHASE 07 Test Report

**Version:** 0.3 — final implementation run  
**Date:** 2026-12-02 (Asia/Shanghai)  
**Environment:** Windows; Node.js 26.13.1; Microsoft Edge headless; local Node HTTP server at `127.0.0.1:4173`

**Status meanings:** PASS = actually run and passed; FAIL = run and failed; BLOCKED = source or procedure prevents a meaningful check; NOT TESTED = no check was run.

## Executed checks

| Test | Status | Result |
|---|---|---|
| Development server starts and serves the page | PASS | Local server returned the application at HTTP 200. |
| HTML entry, JSON modules, and menu render | PASS | Microsoft Edge loaded the app title and main menu. |
| Main-menu destinations | PASS | New Investigation, Case Files, Settings, Credits, and return navigation work. Continue is disabled without a compatible save. |
| Keyboard entry and focus after navigation | PASS | Tab reaches the skip link and New Investigation; focus moves to the new screen heading. This is a limited smoke check, not a full keyboard audit. |
| Location navigation and hotspot | PASS | Entered the laboratory and inspected the terminal reference, which revealed DIG-004. |
| Evidence progress versus source/legal status | PASS | Discovery, review, and player-created connections work without promoting source authenticity, custody, or admissibility. |
| DIG-004 separation | PASS | Original Terminal Time, Server Event Time, and Time Zone remain NOT PROVIDED; authentication is UNVERIFIED; 22:06 remains only a design reference. |
| Interview controls | PASS | Topic and evidence-reference interactions render; Voss has no live interview control. Approved verbatim dialogue is not present. |
| Deduction board operations | PASS | Player-authored relation, edit, removal, undo, node removal, and history are covered by the Node suite; Edge smoke checks a relation and undo. |
| Save and reload | PASS | Save state survives Edge reload. Unit checks reject corrupt/incompatible saves without replacing the loaded state. |
| Ending-condition logic | PASS | Unit tests cover Silent Ward and Last Witness priority/candidates, audio-source review prerequisites, Lost Truth candidate conditions, and Final Verdict's edited-clip and independent-origin gates. Final Verdict remains source-gated in the actual registry. Edge confirms a behavior-based Last Witness candidate and verifies no final-choice button can force an outcome. |
| Six viewport widths | PASS | No horizontal page overflow at 1920×1080, 1600×900, 1366×768, 768×1024, 390×844, or 320×720. |
| Visual inspection | PASS | Latest Edge screenshots at 1366×768 and 390×844 were reviewed. They are temporary screenshots, not evidence assets. |
| Missing original audio/video | PASS | App operates without original media; no audio/video elements or fabricated playback are present. |
| Evidence/source placeholder boundary | PASS | Evidence detail pages visibly identify illustrative mockups. No raw transcripts, reports, logs, hashes, signatures, or original images were generated. |
| Risk tracking | PASS | RISK-01 through RISK-05 remain explicitly open in the case file and risk tracker. |
| JavaScript syntax checks | PASS | `node --check` passed for the main module, game state, ending and conduct systems, and both test scripts. |
| Native unit/system suite | PASS | `npm test`: 11 tests passed, 0 failed. |
| Browser smoke suite | PASS | `npm run test:browser`: menu, settings, navigation, evidence, timeline, interview, board, save/reload, endings, and viewport checks passed in Edge. |

## Not tested or blocked

| Test | Status | Reason |
|---|---|---|
| Google Chrome browser run | NOT TESTED | Chrome was not installed or discoverable in this workspace. |
| Complete keyboard-only audit | NOT TESTED | Smoke checks cover initial focus, screen-heading focus, and native controls; every branch and focus order still needs manual review. |
| Screen-reader behavior | NOT TESTED | No assistive-technology audit was run. |
| Measured color-contrast audit | NOT TESTED | No automated or manual contrast measurement was run. |
| Full subtitles and audio-volume behavior | BLOCKED | No audio assets or approved dialogue are loaded. The volume control is a saved preference only. |
| Final Verdict ending | BLOCKED | Required original records and verified authentication, integrity, custody, and admissibility data are absent. The current registry correctly keeps these conditions pending. |
| Validation of original evidence contents and chain of custody | BLOCKED | Original images, recordings, transcripts, reports, raw logs, hashes, signed custody records, and search records were not supplied. |
| Complete narrative walkthrough and dialogue branches | BLOCKED | Approved full scene prose and verbatim dialogue are not loaded into the prototype. |
| Exact artwork and evidence-image crop checks | BLOCKED | Approved finished scene and evidence images were not supplied. |

No NOT TESTED or BLOCKED item is treated as a pass. The five inherited risks remain open. This report does not approve PHASE 07 or start PHASE 08.
