# THE LAST WITNESS — PHASE 09
## CHARACTER SYSTEM REPORT

**Status:** Existing four interview systems are connected to saved branch state. All authored responses remain draft and are not interview transcripts.

## Character support

| Character | Current topics | Evidence/context behavior | Boundary retained |
|---|---:|---|---|
| Noah Reed | 5 | Topic responses can change when a later-discovered matching record is available; players can explicitly present a record under a selected topic | No sudden confession, no demeanor-based truth test, no claim that 22:06 is authenticated |
| Claire Bennett | 4 | Archive, ECHO, copy, and proposed-report topics can be challenged with their mapped draft references | DOC-002 stays provenance pending; omission/self-protection does not establish homicide |
| Detective James Carter | 4 | Scene, evidence-handling, calibration, and interview-procedure references can be presented by topic | Original source and procedure gaps remain open; no investigator summary is treated as an independent device record |
| Dr. Evelyn Shaw | 3 | Assessment scope, earlier material, and behavior limits remain available; TES-004 context can be presented | Psychological evaluation does not determine guilt, innocence, deception, or the physical crime sequence |

Dr. Elias Voss remains archival only and has no live interview control.

## Player interaction

- Select a character, ask an existing topic, present a discovered record in a chosen context, or mark a question unresolved.
- Topic prerequisites declared in `requiresEvidence` are enforced.
- Presenting undiscovered material is rejected. An evidence/topic mismatch returns a neutral system response instead of selecting an unrelated topic.
- The history records branch ID, selected choice, response, related records, contradiction edges already raised, and the global draft status.
- Open questions can be linked to a discovered reference for review. Linking does not close the question or authenticate the reference.
- Questions and responses persist across reload and save restore.

## Dialogue provenance and approval

All current topic text in `data/game/dialogues.json` remains `AUTHORIAL DRAFT — PENDING USER REVIEW`. The proposed expanded dialogue nodes in `docs/phase-08a/CHARACTER_DIALOGUE_REVIEW.md` are not loaded or treated as approved lines. Where a player-created contradiction needs a character reaction and no approved response exists, the interface says so rather than inventing one.

## Remaining character work

- Obtain approval for formal dialogue and response variants before adding any new case-specific lines.
- Supply original interview records before treating any paraphrase as a historical statement.
- Add per-character changes in trust or disclosure only after their causal consequences have approved content; current conduct is recorded without rewriting character knowledge.
- Maintain Evelyn’s legal/professional boundary and document actual assessment procedure before showing a completed case pause.
