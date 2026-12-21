# S11 source timing

- Both authored interactions are restored after paragraphs 12 and 24, across the three prior camera-consent responses and the three original water-safety routes.
- Negotiated consent has one fewer earlier paragraph, so a single authored paragraph appears on the opposite side of each checkpoint on that route. The leave-water route finishes its safety response at paragraph 24 under negotiated consent; its continuation does not require an empty node.
- Native RED reproduced the first prompt at paragraph 37 instead of 12. GREEN replayed 36 combinations, compared the full Russian paragraph trace and flags to the canonical graph, and checked Back and serialized resumption at both extra choices. No camera or safety choice effects were changed.
- Totals: 70 of 96 extra choices at source timing; 26 remain at compatibility boundaries. Full CI is still a release gate.
