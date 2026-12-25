# R02.7.2a - S04 paragraph placement

C90/C91 belong after source paragraphs 42/85, not at scene end.
The accepted and declined responses contain four paragraphs; the negotiated
response contains three. Use route-conditioned, effect-free native
continuations to show the same canonical paragraph IDs exactly once on all
three routes. Preserve the two S03 pharmacy reactions in their original order.

Native regression reproduces C90 at paragraph 128 before the fix and tests
all 24 combinations after it (three consent responses, two pharmacy outcomes,
four authored answer pairs), including Back and JSON roundtrip. Each canonical
paragraph sequence, route state and flags match the historical comparison.
No art, plot, Studio runtime, or original manuscript changes. New save
roundtrips do not establish old action-log migration. Draft only.
