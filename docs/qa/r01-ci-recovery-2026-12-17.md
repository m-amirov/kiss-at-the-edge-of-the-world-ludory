# R01 CI recovery — timeout isolation (2026-12-17)

Baseline source: `a49e70695cbc596468f3cb0a2685a2c95aed5ebe` in Draft PR #9.

- M4 run [49991537047](https://github.com/m-amirov/kiss-at-the-edge-of-the-world-ludory/actions/runs/49991537047): SUCCESS; 85 pass, zero failures, one explicit skip (local Ludory M4A checkout unavailable); real Chromium PASS; 118 evidence files. Artifact ID 17089163274.
- M3 run [49991537046](https://github.com/m-amirov/kiss-at-the-edge-of-the-world-ludory/actions/runs/49991537046): CANCELLED at its 60-minute job limit (06:23:30 to 07:23:42 UTC); 300 passing subtests printed and no failed assertions in the available log. The absent remainder is not PASS.
- M3 previously ran the entire `tests/*.test.mjs` glob (79 files at baseline) on one runner with concurrency 2. Split the exact same glob using Node 22 native `--test-shard=1/4` through `4/4`, retaining concurrency 2 per runner. Matrix fail-fast disabled; stable aggregate `narrative` check succeeds only when the matrix succeeds. `npm test` remains unchanged for local full-suite runs. No test or game files changed.
- Both workflows explicitly checkout and assert the PR head SHA (M4 uses event SHA for its existing push trigger). Evidence applies only to the tested source; final integration must also verify the merged tree.
- Synthetic local Node v22.16.0 smoke: four partitions ran 20/20/20/19 unique passing fixture files respectively, no overlaps, complete union of 79. This verifies CLI partition behavior, not actual game tests. Local Git checkout was blocked by DNS resolution of github.com.
- New exact-head CI remains required; no release or merge authorization, no change to remaining fidelity, asset-rights, security, owner registry, audio, or platform gates.
