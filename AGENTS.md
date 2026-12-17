# Agent instructions — Kiss at the Edge of the World (Ludory)

## Project and scope
- Authoritative playable project: `game-studio/`. Treat `game/` as a historical canonical comparison, not a second production target.
- Original source: m-amirov/kiss-at-the-edge-of-the-world at 1e775f1fcd5269b2574b5a120a1f4f6f716ebb8c. Preserve original authored prose, choices, artwork, flags and endings. Do not invent missing choices or regenerate art without authorization.
- Preserve Studio-owned shell/runtime and component trust; do not hand-edit them to bypass native checks. Keep economy disabled (no premium choices, currency, rewarded ads or IAP).

## Workflow for Agents
Read [integration notes](docs/workflow-for-agents.md) and activate only relevant project skills in `.agents/skills/`. Use root-cause-debugging for failures, regression-testing for fixes, git-workflow for every Git task, browser-qa for actual UI acceptance, verification for evidence, release-verification for release gates.
- Inspect exact HEAD, relevant logs and current diff before changing anything. Use minimal changes, preserve user work; never weaken assertions or bypass validations for green CI.
- Main-first except when an existing authorized PR, branch protection or unfinished fidelity requires isolation. PR #9 is the current Draft fidelity branch; keep it draft and unmerged until its complete fidelity and exact-head checks pass. No force pushes or deletion of unmerged branches.
- Run native tests, report commands, counts, exit status, exact SHA, CI run IDs and omissions. Distinguish source checks, browser QA, artwork/rights, exported package, platform acceptance and publication. Prior green runs do not certify new HEAD.
- No publication, owner rights attestation, dependency/security acceptance or Studio trust changes without the corresponding evidence and authorization. No unrelated project or framework changes.

## Native checks
From repo root: `npm test`, `node tools/m4-build-presentation.mjs --check --project game-studio`, `npm run qa:m4:browser` with the workflow-pinned Playwright/Chromium installed. M3 and M4 must succeed on exact final PR HEAD. Check `git diff --check`. The presentation generator owns `game-studio/src/presentation.js`; change the source manifest and regenerate, never bypass its validation.
