# S66, S09 and S10 source timing

- Both authored interactions in each scene belong to the shared opening: S66 after paragraphs 33/67, S09 after 12/24, S10 after 15/31. The later choices and flags are preserved.
- Native RED reproduced first prompts at paragraphs 101/37/47 respectively on the sampled routes. GREEN ran 36 combinations (three prior/scene routes per scene, each with all four answer pairs). It compared every Russian paragraph, flags and route lock against the canonical graph, and tested Back and serialized resume at both extra choices.
- The full cross-scene matrix follows the new checkpoints while retaining the same 64 S08/S66/S09 combinations and 16 S10/S11 combinations. Full CI is still a release gate; this slice's focused run covered the new positions, canonical beats and asset provenance.
- Totals: 68 of 96 extra choices at source timing; 28 remain at compatibility boundaries.
