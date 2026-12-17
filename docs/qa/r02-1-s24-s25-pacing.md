# R02.1 — exact authored paragraph placement (S24/S25)
Baseline R01: `d5f8a2ecceaed056f90f6e4571b8ed6e06a94db1`, M3 and M4 both SUCCESS. Source pinned at 1e775f1fcd5269b2574b5a120a1f4f6f716ebb8c; `original-interactive-beats.js` content exactly matches the source file.

Restore four previously absent authored choices (S24 C90/C91, S25 C90/C91) at source thresholds 9/18/11/22, rather than appending them at scene ends. Split the already source-verified canonical dialogue blocks, retaining every original beat ID, text, choice, flag and visual binding. Conditional dispatches use existing route/contact/response flags; no new romance/economy effects, no new art, no framework modifications. Native continuation and paragraph counting tests cover Eric, Alice, all three Nick contacts and all three Damir contacts. Chromium test checks two visible enabled buttons for each new choice.

Inventory after this candidate: 56/96 choice nodes present; 40 absent; 52 earlier choices remain boundary-only. Four new exact-placement candidates require CI verification. Legacy action-log migration is NOT implemented; preserving original beat IDs does not guarantee old saves. Remaining delayed echoes, all other placement debt, release gates and owner registry stay open.

Exact-head M3/M4 and native tests pending; no merge or publication.
