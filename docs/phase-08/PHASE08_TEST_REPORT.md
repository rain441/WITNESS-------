# PHASE 08 — Test Report

**Date:** 2026-12-02  
**Scope:** Data integration and regression of existing PHASE 07 interactions.

## Automated tests

`npm test` — **14 passed, 0 failed**.

Covered checks include unique data IDs and references, evidence state vs. source status, undiscovered evidence rejection, deduction history/undo, DIG-004 time-field non-inference, ending evaluation gates and priority, audio-source separation, interview branching after evidence discovery, timeline unlock/order, multi-anchor calibration gating, and save restore/incompatibility handling.

## Browser smoke test

`npm run test:browser` — **passed in Microsoft Edge headless** against the existing local server.

- Menu destinations, no-save Continue state, keyboard navigation, and screen focus passed.
- New investigation, location entry, hotspot discovery, evidence archive, timeline DIG-004 separation, interview branching, evidence handling, deduction connection/undo, ending candidate, and save/reload passed.
- No horizontal overflow at 1920×1080, 1600×900, 1366×768, 768×1024, 390×844, and 320×720.

## Not tested / blocked

- Chrome browser run was not performed.
- Screen-reader and manual keyboard-only audit, contrast audit, and real-world legal/admissibility review remain outstanding.
- No end-to-end run can authenticate original evidence, because original photographs, recordings, logs, reports, search/custody records, and hashes were not supplied.
- The browser smoke test previews a conduct-based ending; it does not validate final cinematic assets or prove the final source gate.

## PHASE 07 regression result

Existing menu, navigation, scene inspection, archive, interviews, timeline, deduction board, ending review, and save flow remained operational in the tested Edge smoke path. No CSS layout redesign or save-schema version change was made.
