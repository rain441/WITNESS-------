# PHASE 08 — Story Integration Report

**Date:** 2026-12-02  
**Status:** Integrated into the playable prototype; narrative prose pending user review.

## Source basis

The only available story source is the consolidated `C:\Users\Lenovo\Desktop\Witness.docx` PHASE 01–05 text, with the later state decisions recorded in `docs/phase-05/PHASE05_APPROVAL_ADDENDUM.md`. The Word file has no document-level version or sign-off marker. Its story facts are used as the sole available baseline; narrative prose written for this integration is labelled as a draft adaptation, never as an approved quotation.

## Integrated story

`data/game/story.json` contains the Blackwood City and Blackwood University premise, five act summaries, act unlock evidence, the open question for each act, and the final story reveal. The approved case facts retained are:

- Noah Reed is the sole killer in the approved story design.
- His motive is Voss’s plan to place primary responsibility for the PROJECT ECHO data failures on Noah.
- The approved design chronology places the blow at 22:02, drive ejection at 22:06, concealment at 22:09, departure at 22:11, return at 22:14, staged discovery at 22:16, and the call at 22:18 EDT. These remain design times, not authenticated device or forensic times.
- Noah removed and hid the master drive, returned, staged discovery, and called for help.
- The edited audio is an investigative manipulation lead, not standalone proof of homicide.
- Claire’s unauthorized copy and omissions protect her from professional/procedural consequences; they do not establish that she killed Voss.
- Evelyn’s assessment is limited context, not proof of guilt, innocence, or deception.

The investigation screen shows only act summaries unlocked by discovered records. Act V and the full story reveal require the player’s complete inference structure and a saved review draft. The reveal remains explicitly separate from legal authentication and admissibility.

## Character integration

`data/game/characters.json` now contains source-limited profiles for Noah, Voss, Claire, Carter, and Evelyn. Known education, professional role, social background, public identity, motive, secret, knowledge boundary, and fear are included only where the source states them. Unstated biography is labelled as unstated rather than filled in. The interview view displays only public identity, education, and manner; it does not expose hidden secrets as an automatic answer.

## Remaining approval work

- The narrative adaptations and reveal wording need user review.
- The separate approved master design and individual phase files remain unavailable.
- No original story transcripts, live Voss interview, or additional evidence were invented.
- A full cinematics/ending-scene build belongs to asset production and is not represented by this content integration.
