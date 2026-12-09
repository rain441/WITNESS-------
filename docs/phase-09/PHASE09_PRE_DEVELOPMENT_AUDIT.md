# THE LAST WITNESS — PHASE 09
## PRE-DEVELOPMENT AUDIT

**Date:** 2026-12-05  
**Scope:** Read-only inventory and baseline verification before PHASE 09 implementation.  
**Authorization boundary:** The PHASE 09 directive authorizes development while explicitly retaining PHASE 08A's pending independent review. No PHASE 08A proposal or draft dialogue is promoted by this audit.

## 1. Existing project and runtime

| Area | Current implementation | Audit finding |
|---|---|---|
| Runtime | `index.html`, Vanilla JS ES modules, CSS files under `css/`, JSON data under `data/game/`; Node built-in development server | Working prototype; no large frontend framework. |
| Screens | Main menu/opening, investigation, evidence, interviews, timeline, deduction, final review, case files, settings, credits | Core screens exist and remain the compatibility baseline. No ending-cinematic screen or replay flow is connected. |
| Investigation | Eight indexed locations; all are directly accessible; hotspots add referenced evidence | Order is flexible, but permanent missed-clue states and branch-aware location unlocks are not modeled. Hotspot review is record-only. |
| Evidence | UNKNOWN → DISCOVERED → ANALYZED → CONNECTED player progress; source/integrity/custody/legal fields are separate | Correct separation is present. Player review does not authenticate sources. |
| Timeline | Evidence-gated design events, date/person filters, distinct DIG-004 raw time and reference fields | Display is a design chronology; source times remain unverified. |
| Deduction board | Player-added evidence/character/timeline nodes, relation and rationale, edit/remove/undo/history | Supports manual hypotheses. Current ending group completion treats any non-incomplete/non-overturned edge as connectivity, without validating that the edge semantics support the target fact. |
| Interviews | Four living characters, topic branches and discovered-evidence responses; Voss remains archival only | All 16 topics are marked authorial drafts. No player choice trees, investigation-order responses, or contradictions-exposed state. `ask()` selects the last discovered matching evidence key rather than a declared branch priority. |
| Endings | Conduct/evidence evaluator with four ending records | Final Verdict is source-gated. Silent Ward, Lost Truth, and Last Witness can produce candidates/previews, not fully certified legal outcomes. No cinematic/replay transition is implemented. |
| Save | Versioned localStorage envelope (`tlw.save.v1`), state schema version 1, incompatible/corrupt data preserved | Existing saves restore. State includes discovery, interview history, timeline progress, deduction history, conduct and final-review draft. No explicit act, route-choice, missed-clue, or ending-playback state. Additive defaults can preserve schema 1 compatibility. |
| Accessibility/layout | Skip link, keyboard focus restoration, reduced-motion preference, responsive CSS | Existing smoke coverage verifies keyboard navigation and no horizontal overflow at six viewports; screen reader/manual accessibility remain untested. |

## 2. Current game-flow and branching gaps

1. Five act summaries are gated by fixed conjunctions in `story.json`; ACT II requires DOC-002 despite its unverified/compromised source status, ACT III requires all four interview records, and later acts require every listed record. Thus open location access does not guarantee progress when a clue is skipped.
2. Branching currently means an evidence-specific response is selected after discovery. The system does not model branch IDs, available choices, investigation-order conditions, durable route decisions, or content unlocked/missed by those decisions.
3. Existing conduct flags support assessment, handoff, concealment, leak, off-record contact, and audio interpretations. These are saved, but there is no unified decision journal explaining which ending conditions they affect.
4. The ending evaluator does not produce an ending scene, final narrative sequence, or restart/replay transition. It returns a candidate, blocked state, or incomplete state.
5. The ending and act gates use all-listed-evidence conditions; there is no approved alternative-route configuration. The PHASE 08A proposed roles/routes remain pending and cannot be silently used to relax proof requirements.

## 3. Source, approval, and narrative controls

- PHASE 08A has seven BATCH A proposal documents in `docs/phase-08a/`; the proposal review explicitly awaits approval. Alternative routes and the proposed dialogue lines remain unapproved.
- `data/game/dialogues.json` labels the interview material `AUTHORIAL DRAFT — PENDING USER REVIEW`; it is not a supplied transcript.
- `data/game/story.json` labels narrative prose as a source-derived adaptation pending review. Its design chronology is not authenticated evidence.
- The 25 evidence registry entries are source-limited design records. No original scene photographs, audio, transcripts, forensic reports, server/access logs, camera footage, hashes, search records, or signed custody records are present.
- DIG-004 original terminal time, server event time, time zone, and authentication are absent. `22:06` remains a design reference.
- DIG-002 actual footage and coverage evidence are absent. Approved coverage limits exclude office-interior footage and direct killing footage.
- AUD-001 and AUD-002 remain separate items; source, integrity, comparison, custody, and admissibility are unresolved.
- RISK-01 through RISK-05 remain open. VAL-01/VAL-02 design decisions remain separate from source authentication; VAL-03 retains its lawful-process boundary.
- No historical approval record is modified by PHASE 09 work.

## 4. Baseline tests and environment

| Check | Result | Evidence / limitation |
|---|---|---|
| `npm test` | PASS — 14 passed, 0 failed | Node test runner; synthetic system fixtures validate logic, not real evidence. |
| `npm run test:browser` without a running server | FAIL (environment/setup) | Headless Edge opened the base URL with no project server active; document title was `127.0.0.1`, not the app title. This was not a source-code assertion against the app. |
| `npm run dev` then `npm run test:browser` | PASS | Edge smoke completed menu/navigation, investigation, evidence, interviews, deduction, save/reload, candidate persistence, and six viewport overflow checks. |
| Chrome compatibility | NOT TESTED | The existing automated browser script launches Edge. |
| Manual screen reader/legal/source validation | NOT TESTED / BLOCKED | Not part of the automated baseline; original source exhibits remain absent. |

## 5. Compatibility requirements

- Retain the existing HTML/CSS/Vanilla JS/JSON architecture and PHASE 06 visual direction.
- Keep current screen actions, keyboard focus behavior, reduce-motion preference, and responsive layout.
- Preserve schema-version-1 saves; add new fields with safe defaults or document and test a migration before changing the version.
- Keep unknown, discovered, analyzed, and connected progress separate from source authentication, integrity, custody, and legal status.
- Keep all unapproved narrative/dialogue visibly draft; where approval is required, use a neutral placeholder or interface rather than turning a proposal into production fact.
- Do not add evidence, witness, footage, logs, legal process records, or timestamps that are not in the approved source material.
- Alternative evidence routes may not be used to satisfy a final proof gate until their requirements are approved.

## 6. Planned implementation scope and known blockers

PHASE 09 can safely extend state/navigation, generic branch metadata and choice recording, an investigation decision journal, evidence/timeline/board cross-navigation, candidate-ending presentation, and save-compatible replay mechanics. New case-specific dialogue and alternative proof routes remain blocked on approval. If a route lacks approved content, show its current unresolved state rather than manufacturing a fact or outcome.

**Pre-development conclusion:** Existing prototype is a functional baseline with working core interactions and tests. It does not yet deliver a complete branching playthrough or ending sequence. PHASE 09 can proceed with compatibility-preserving systems work while all PHASE 08A proposal, source, and narrative approval states remain unchanged.
