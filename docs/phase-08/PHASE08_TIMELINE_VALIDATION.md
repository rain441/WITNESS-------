# PHASE 08 — Timeline Validation

**Date:** 2026-12-02  
**Status:** Source-derived design chronology integrated; raw time sources unverified.

## Coverage

`data/game/timeline.json` contains 38 events: TL-01 through TL-37, with TL-08 separated into TL-08a (18:48 archive/export reference) and TL-08b (19:12 submitted-clip edit reference). It spans the preceding evening, the day of the death, the crime sequence, initial response and interview, overnight follow-up, and the next-day search and review. The timeline UI supports filtering by each of the five people and shows source, precision, authentication, related evidence/statements, what other characters know, dispute state, and logic-review note.

Events are sorted by date and design time rather than event ID; this places TL-36 at 11:05 before TL-35 at 14:20. Events are initially limited to the public scene/interview records and the opening time window. Other entries unlock through discovered registry records and become board nodes only after unlock. Time calibration TL-35 requires all four design anchors (DIG-001, DIG-002, DIG-003, and FOR-003); finding only one does not reveal the corrected-clock event.

## Corrected event/evidence links

- DIG-004 → TL-17 (22:06 design reference); not TL-16.
- HID-001 → TL-18 (design concealment) and TL-32 (design recovery); not the return event TL-20.
- DIG-005 → TL-32 (recovery/imaging reference).
- DIG-006 → TL-08a (archive export access); AUD-001 → TL-08b and TL-26 (clip design event and later submission record).
- AUD-002 remains separate and is associated with the source-audio comparison/export reference; the source recording’s original meeting date is not established by a supplied file.
- PHY-002 links to the source-described contact/scene-record events TL-15, TL-16, TL-21, TL-25. PHY-003 links to scene documentation/review TL-24, TL-25, TL-36.
- TL-30 remains Evelyn’s 01:10 contact, not drive recovery. Drive recovery remains TL-32 at 08:52.

These links are implementation cross-references, not authenticated underlying records.

## Time source validation

- The camera’s 18-minute offset is a design rule pending VAL-02’s coverage/source records and documented clock calibration. The display keeps design and source status separate.
- TL-08a at 18:48 and TL-08b at 19:12 are design references. The second time still needs independent corroboration under RISK-03.
- TL-17’s 22:06 is a design time only. Original terminal time, server event time, time zone, conversion, precision, and authentication remain unprovided under VAL-01.
- 22:02 is the designers’ actual fatal-strike time in the story model, not an autopsy conclusion. The forensic report itself is absent and the interface does not present a minute-specific medical finding.

## Logic findings

- **CONSISTENT at design level:** no duplicate event IDs; 38 unique chronology entries; event order is date/time sorted in the interface; event/evidence references resolve; the 11:05 image review precedes the 14:20 calibration review.
- **UNVERIFIED:** all exact source timestamps and original records, including access, call-point, camera, audio, search, and custody records.
- **Disputed/conditional:** the camera clock calibration, Noah’s movements/statement, the 22:06 terminal event, the 19:12 clip edit time, and source/custody-dependent next-day recovery events.

No missing raw source was backfilled and no clock field was inferred from 22:06.
