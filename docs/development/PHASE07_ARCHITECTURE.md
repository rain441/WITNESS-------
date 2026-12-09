# PHASE 07 Prototype Architecture

**Version:** 0.2

## Runtime

- HTML entry: `index.html`.
- Native CSS modules: `css/reset.css`, `variables.css`, `typography.css`, `layout.css`, `components.css`, `responsive.css`.
- ES modules: `js/main.js`, `js/state/gameState.js`, `js/systems/*.js`, `js/utils/*.js`.
- Narrative and registry data: JSON files under `data/game/`.
- Development server: `scripts/dev-server.mjs`, using Node built-in HTTP facilities only.
- Tests: Node's built-in test runner; no framework or runtime dependency is installed.

## State ownership

`createGameState` is the only mutable game-state owner. It exposes snapshots, update operations, subscriptions, reset, versioned save, and recovery. The browser stores one versioned save under `tlw.save.v1`. An unreadable or incompatible record is not deleted on startup; the interface warns before a new game can replace it.

The state records screen/location, discovered and reviewed evidence, player-created board nodes and connections, interview actions, settings, action history, and ending review status. Source authenticity, evidence integrity, custody, and admissibility remain immutable case-data fields in this prototype and cannot be promoted by player actions.

## Evidence progress

Player progress uses UNKNOWN → DISCOVERED → ANALYZED → CONNECTED. ANALYZED means the player reviewed the available abstracted design summary; it does not mean an absent forensic item was tested. CONNECTED is only an inference-board state. Evidence source, integrity, custody, and legal-use fields appear separately beside it.

## Interactions

- Investigation hotspots reveal only references in the approved registry.
- Interviews accept topics and discovered evidence references. The UI identifies dialogue as scaffolding because approved verbatim dialogue is not present.
- Timeline events are labeled as design chronology; record validation remains pending. DIG-004 has blank raw source fields.
- Deduction nodes can be added through select-and-submit controls. Connections require a relation and a player-authored rationale. Edit, remove, undo, and history are available without drag-and-drop.
- Final review stores a player-authored draft with a proposed person, motive, sequence, supporting discovered references, alternative explanation, and procedure concerns. Saving the draft is not a charge or verdict.
- The four ending conditions are loaded from the ending sections in the consolidated `Witness.docx`. The evaluator returns a conduct-based candidate, an incomplete state, or a source-gated state; it cannot trigger an ending from a final choice button. `THE FINAL VERDICT` remains blocked unless every required record passes source, integrity, custody, and admissibility gates, every inference group has at least two independently verified source origins, and the player records the edited-clip interpretation after reviewing the comparison references. Player review does not authenticate missing source material. The Silent Ward card is only a candidate in this prototype; it does not claim that an assessment has legal authorization or that proceedings have actually been paused.

## Running

Run `npm run dev` from the project root, then open `http://127.0.0.1:4173` in Windows Chrome or Edge. `npm test` runs the core-system checks.
