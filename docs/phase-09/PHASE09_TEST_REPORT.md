# THE LAST WITNESS — PHASE 09
## TEST REPORT

**Date:** 2026-12-05  
**Result vocabulary:** PASS / FAIL / BLOCKED / NOT TESTED.  
Synthetic fixtures test software logic only; they do not authenticate production evidence.

## Executed commands

| Command | Result | Evidence |
|---|---|---|
| `npm test` | PASS | 22 Node tests passed, 0 failed. Includes evidence/status separation, relation semantics, ending gates, audio separation, dynamic draft branches, contradiction context, route order, act gates, source-time separation, and save compatibility. |
| `npm run dev` + `npm run test:browser` | PASS | Headless Microsoft Edge: menu, focus, investigation, archive, timeline, interviews, question journal, cross-links, deduction, save/reload, Last Witness preview, Silent Ward preview, replay, and six viewport widths. |
| `$env:EDGE_PATH='<Chrome executable>'; npm run test:browser` | PASS | Same browser smoke suite launched in headless Google Chrome; same interaction and viewport checks passed. |

The browser test requires the development server at `http://127.0.0.1:4173`. An initial run without the server failed its document-title assertion; after starting the server, Edge and Chrome both passed. This was an environment setup failure, not an application assertion failure.

## Scenario matrix

| # | Scenario | Result | Test evidence / limitation |
|---:|---|---|---|
| 1 | Complete normal playthrough to a production Final Verdict | BLOCKED | The app and candidate routes run, but source authentication/admissibility gates cannot pass with missing original records. No production verdict is asserted. |
| 2 | Alternative investigation order | PASS | System test visits all locations in different orders; locations remain revisitable and route order is stored. This is a route-access test, not an alternate final proof chain. |
| 3 | Claire-first investigation | PASS | Archive/copy hotspot followed by Claire’s existing draft topic works; DOC-002 remains unverified/compromised pending source review. |
| 4 | PROJECT ECHO-first investigation | PASS | Voss correspondence index followed by Noah’s existing ECHO draft topic works; source documents remain absent. |
| 5 | Audio-first investigation | PASS | Submitted clip hotspot followed by Noah’s existing audio topic works; no audio is fabricated or authenticated. |
| 6 | Skip optional clues | BLOCKED | No approved ESSENTIAL/OPTIONAL classifications or alternative chains exist. Locations are revisit-accessible, but no claim is made that all current gates can be bypassed. |
| 7 | Omit a currently required item | PASS | Synthetic Final Verdict test omits DOC-003 from the current hard-gate support list and verifies the theory is incomplete. “Required” here describes existing configuration, not an approved PHASE08A essential classification. |
| 8 | Unverified evidence | PASS | DIG-004 fields remain blank except the unverified 22:06 design reference; review, connection, and audio comparison do not promote source status. |
| 9 | Contradictory evidence | PASS | `CONTRADICTS` / `CONTEXTUALIZES` links do not satisfy a proof group; unresolved contradiction blocks it until the player revises the board. |
| 10 | Evidence mishandling | PASS | Synthetic logic fixture reaches the current Last Witness and Lost Truth candidates after their existing conduct conditions. These are route-logic tests, not real evidence findings. |
| 11a | THE SILENT WARD | PASS | Browser preview reached after assessment conduct; copy says assessment does not determine guilt or automatic hospitalization. Actual legal process remains unverified. |
| 11b | THE FINAL VERDICT | PASS | Synthetic fully authenticated fixture reaches the evaluator candidate, including independent-origin checks. Production route remains BLOCKED. |
| 11c | THE LOST TRUTH | PASS | Synthetic complete-theory/compromised-lines fixture reaches the current candidate. Real source defects/substitutes are not verified. |
| 11d | THE LAST WITNESS | PASS | Browser candidate and dedicated preview screen reached from recorded conduct; no ending-selection button is present. |
| 12 | Save and resume | PASS | Node state test and browser reload restore progress; browser smoke also verifies the reduced-motion preference is reapplied after reload. |
| 13 | Restart investigation | PASS | Browser replay clears case progress, preserves settings/opening flow, and begins a new case; the reduced-motion preference remains active. |
| 14 | Dialogue state persistence | PASS | Branch/interview history and open question persist through save/reload; legacy version-1 save receives defaults for new fields. |
| 15 | Deduction Board persistence | PASS | Player nodes/edges persist; undo/edit behavior and timeline/evidence cross-links work. |
| 16 | PHASE 07 regression | PASS | Existing menu, navigation, evidence, interviews, timeline, board, save flow, and ending evaluator remain functional in the smoke path. |
| 17 | Responsive layout | PASS | No horizontal overflow at 1920×1080, 1600×900, 1366×768, 768×1024, 390×844, and 320×720. |
| 18 | Keyboard interaction | PASS | Automated Tab navigation reaches skip link and New Investigation; focus moves to the screen heading after navigation. Full manual keyboard audit remains NOT TESTED. |
| 19 | Browser compatibility | PASS | Automated smoke passed in installed Edge and Chrome builds in this environment. Other versions/OS configurations remain NOT TESTED. |

## Not tested / blocked

- Screen-reader review, manual accessibility/contrast audit, and platform testing beyond this Windows environment: **NOT TESTED**.
- A real source-authenticated Final Verdict, original audio/video comparison, lawful evidence acquisition, signed chain of custody, and legal admissibility: **BLOCKED** pending source materials and review.
- Approved alternate evidence routes and a production approved dialogue script: **BLOCKED** pending PHASE 08A review.
- Cinematic music, voice acting, character/scene art, and final production animation assets: **NOT TESTED / NOT SUPPLIED**.

## Output artifacts

Headless browser screenshots were written to the system temporary directory during testing; they are not evidence assets and are not part of the case registry.
