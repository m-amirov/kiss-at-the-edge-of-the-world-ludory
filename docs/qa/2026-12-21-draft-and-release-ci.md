# Draft and release CI

| Request | M3 narrative | M4 Chromium |
| --- | --- | --- |
| Draft PR, no full-ci label | Fixed graph/provenance contracts plus changed tests and test files named for changed scenes | Real desktop/mobile startup, early choice, Back, save/reload; presentation proof |
| Ready PR, or draft PR with full-ci label | All tests/*.test.mjs once across four general shards and the dedicated finale shard | Full existing real-game browser suite; presentation proof |
| Existing visual-migration push | Full suite | Full suite |

For a draft synchronize event, the target test list uses the event's previous
head, so a multi-commit push includes every changed test. When there is no
previous-head field, compare the tip with its parent. Changed code under
game-studio/src can also select tests by scene ID. The draft lane is a smoke
gate, not a proof of coverage; add a focused regression test with every fix.
Four long integration matrices (S04/S05, S06/S07, S08 through S17 and
the five evening/independent branches) are marked `[full]`. The evening
matrix hit the 12-minute draft timeout in run 50865300248; its static
assertions and focused source-route replays remain in draft. They run unchanged in M3
full; the draft runner excludes their names, not their files. Static checks
in those files and focused native S04/S06 timing replays still run in draft.
The preceding S04 draft timed out after 12 minutes (50831388746); increasing
the timeout rather than separating these checks would not deliver fast CI.

The M4 static test selection was a subset of the M3 full suite. It now runs
once in M3; full acceptance still requires both jobs independently. M4 retains
its native generated-presentation check and full Chromium suite. Non-draft
status never selects a smoke-only run.

Before any merge or release, keep PR #9 draft and apply the full-ci label.
Verify **both** successful full runs for the exact final head: M3 narrative
aggregate with all five shards, and M4 browser aggregate with its **Full
Chromium QA** step actually successful. A skipped job or older successful
run does not count. Removing the label on a draft restores quick mode;
once labeled, amendments trigger full again. Package, rights and platform
acceptance remain separate gates.

Full-run time budgets: M3 gets 90 minutes per shard after run 50871425672
exhausted the 60-minute cap on shards 2 and 4. M4 full gets 90 minutes after
run 50882879526 exhausted 40 minutes while still visiting late routes. The
M4 draft bound stays 40 minutes; M3 draft stays at 12. Test commands,
assertions and all aggregate requirements are unchanged.

Run 50882879550 passed general shards 1, 2 and 3. Shard 4 timed out
after 90 minutes; its finale test had already passed after 57 minutes.
Move that whole file to a dedicated required job without changing its
assertions or excluding it from the aggregate. The other files keep a
fixed four-way round-robin assignment.
