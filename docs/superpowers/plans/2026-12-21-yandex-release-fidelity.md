# Full Yandex Games Release Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:executing-plans.

**Goal:** Deliver the full Russian visual novel as a verified release candidate.
**Architecture:** Keep author-owned graph transformations and native tests; export an immutable source snapshot.
**Tech stack:** Node.js 22, Ludory Studio, Chromium, Yandex Games SDK.
**Spec:** ../specs/2026-12-21-yandex-full-release-design.md

## Global constraints
Draft #9 stays isolated; existing routes, art, dialogue and scene/beat IDs are preserved wherever possible. No economy or manual trust workaround.

## Review focus
Different foreground branch lengths, lost or duplicated beat IDs, Back and reload between a choice and its resumed paragraph, original media at the new positions, and Linux/Windows source bytes are independent checks.

## Task 1: S05 paragraph timing
- [ ] Add a red native replay for S05: expect C90 at 31 before weather, C91 at 63 in common prose, then S06; test all three weather options, all four answer pairs and a JSON reload before each answer.
- [ ] Add correctS05Pacing(scenes) to split the early dialogue prefix and common dialogue without changing canonical beats. Update explicit fixture paths and the canonical split list.
- [ ] Generate the presentation proof through its owner and run affected tests, syntax, generator check, and diff check.

## Task 2: Remaining boundary placements
- [ ] Apply the same red/green method to S04 and S06–S23 plus S66/S61, accounting for route-conditional paragraph counts and delayed reactions. Retain every original beat and verify Back/reload.
- [ ] Derive outstanding counts from replay coverage; require 96/96, not merely node existence. Test seven endings and validate or explicitly resolve legacy replay.

## Task 3: Immutable release candidate
- [ ] Require both M3/M4 exact-head checks, local generator and actual-browser QA. Verify authorized Studio export opens with real SDK, Game Ready, language and guest save behavior; inspect hashes, root index and bytes.
- [ ] Bind rights evidence to that ZIP and resolve unsupported portraits, author attestation and dependency evidence. Prepare catalog text and tested promo assets.
- [ ] Test Yandex draft on supported platforms, then request approval for moderation and publication separately.
