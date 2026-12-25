# R02.4 CI recovery — isolate browser runner budget

Baseline `157720e6d300443548e92828938ab74778a29a27` (Draft PR #9).

## Observed evidence

- [M3 50063586143](https://github.com/m-amirov/kiss-at-the-edge-of-the-world-ludory/actions/runs/50063586143): all four shards and aggregate SUCCESS.
- [M4 50063586178](https://github.com/m-amirov/kiss-at-the-edge-of-the-world-ludory/actions/runs/50063586178), job 154340439151: CANCELLED. Runner started at 13:26:33 UTC; cancellation at 14:06:44 UTC matches the configured 40-minute job limit. Static test totals: 95 tests, 94 pass, zero failures, one existing explicit skip. Day-15 authored source and native timing/status/echo tests both passed. Static suite duration 1,994,044.415 ms; presentation check completed as part of successful static step. Chromium began at 14:00:31 UTC, had only ~6 min 13 s, and was canceled before reaching all acceptance assertions. No Chromium failure was printed before cancellation; incomplete browser acceptance is not PASS.
- Partial evidence: [artifact 17125785828](https://github.com/m-amirov/kiss-at-the-edge-of-the-world-ludory/actions/runs/50063586178/artifacts/17125785828), 73 files, 66,986,988 bytes, SHA-256 `cac96402b84ff33f33b51391239b3daa3ef52f14bc91a5b0e3d62c3285e9bbf0`. It is not complete QA evidence.

## Fix

- Run the exact existing M4/M2 test glob in four Node 22 native shards with concurrency 2 per runner and fail-fast disabled, independent 60-minute limits.
- Run the same generated-presentation check on shard 1; each shard and Chromium checkout and assert the exact event SHA.
- Chromium gets an independent 40-minute budget, same Playwright 1.62.1 pin, same browser command and always-upload screenshot artifact.
- Keep the existing required job name `browser` as a fail-closed aggregate: matrix and actual Chromium must both return success; failure/cancellation/skip never qualifies. No game, test, provenance policy, artifact retention, package or engine changes.
- Local Node 22.16.0 synthetic partition smoke used fixture tests named after the actual 30 files in the baseline glob. Shards 8/8/7/7 passed, disjoint complete union of 30. This checks CLI partition behavior, not actual game QA.
- Require fresh M3 and M4 aggregate SUCCESS at exact new head. Defer R02.5 production changes until gate closes. Keep Draft; no merge or release.

## R02.5 prepared source inventory

Pinned original thresholds for the next ten absent C90 interactions: S36 3, S37 4, S51 3, S38 4, S54 4, S39 4, S57 3, S40 3, S64 3, S60 2. Source: docs/migration/original-choice-source-positions.json. The already restored day-15 echoes must not count as original paragraphs. Active/paused and late-close branches require separate timing proofs. No R02.5 runtime changes in this fix.
