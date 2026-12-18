# R02.7.1a — serialized Back assertion correction

Baseline `17e89c1a9563d98a284f1cbf1d15deb86540f02d`: [M4 50101255537](https://github.com/m-amirov/kiss-at-the-edge-of-the-world-ludory/actions/runs/50101255537) and [M3 50101255605](https://github.com/m-amirov/kiss-at-the-edge-of-the-world-ludory/actions/runs/50101255605) failed on the same test, `tests/m4-s65-s03-original-interactions.test.mjs:100`. M4 actual Chromium and three static shards succeeded. M3 three shards succeeded. The failing static shard reported 30 pass/1 fail; failing narrative shard 78 pass/1 fail. Logs show native null-prototype dictionaries compared with ordinary JSON-restored objects. The assertion stopped the remainder of the test; no full PASS inferred.

Fix: compare complete JSON-roundtripped state on both sides, including actionLog and flags, not a projection. Before Back, assert that the alternative answer scene and flag actually committed. No production, source, visual, or gate changes.

Pre-push verification:
- Local Node 22.16.0 reproduces the strict prototype mismatch, accepts the complete normalized state, and rejects four independent mutations (flag, optionId, relations, missing log action).
- Executed both updated test bodies using actual S01–S03 source prefix (21 original scene nodes, 57 total fixture nodes including synthetic S04 terminal), actual vendored Ludory core, and a custom assertion harness: both passed, 16 native combinations, 3,989 assertions. This is not a full Node test run or Chromium acceptance.
- Require fresh M3/M4 exact-head SUCCESS before R02.7.1b. Draft only; legacy migration remains open.
