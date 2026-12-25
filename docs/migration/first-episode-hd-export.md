# Episode-one HD export contract (2026-12-25)

This contract applies to the self-contained draft archives, not publication.
Native Studio remains the source of truth; never edit or recreate Studio-owned
trust records to bypass the exporter.

1. Complete author-owned presentation bindings and regenerate:
   node tools/m4-build-presentation.mjs --write --project game-studio
2. Derive the exact protected source list:
   node tools/first-episode-quality-profile.mjs game-studio
   This follows every reachable graph branch from S01 until S05-intro, including
   every presentation variant and admitted responsive source. It validates
   original SHA-256 digests before returning requiredHighQuality.
3. In the native host-trusted local Studio project, use
   planNarrativePlatformExport with adaptive.maxExpandedBytes = 98566144
   (94 MiB default; the final HD candidate may explicitly use up to 99,250,000 bytes after measured budget analysis, with both ZIP and expanded-size gates below the platform's 100,000,000-byte limit),
   minimumTier = "compact", priorityMaxTier = "baseline",
   requiredHighQuality from step 2, and the optional priority list (source SHA
   bound; may never override mandatory quality). The engine must be at local
   commit 96345ba8f6706dc3922b14e8ce9c9d924ee06607 or a verified descendant.
4. If needed, use the strictly opt-in audioAlternatives from
   docs/migration/first-episode-audio-alternatives.json, after checking the exact
   original hashes. The retained MP3s are byte-identical; only redundant
   corresponding OGG archive members are omitted. Source MP3 and OGG both
   remain in native Studio and Git. This is not a change to the musical work.
5. The mandatory episode tier derives opaque landscape images with long edge
   at most 1600 px, WebP Q80; portrait at most 1440 px, Q78, preserving the
   actual source ratio and never upscaling. Original WebP members remain
   byte-identical; protected alpha sources preserve full source dimensions.
   Budget shortage must abort rather than lower the mandatory tier.
6. Verify BOTH expanded member sum and compressed ZIP size <= 100,000,000 bytes,
   verify exact source, receipt, member hashes and decoded dimensions, then
   play the actual ZIP from S01 to S05 on desktop and a narrow mobile viewport.
   Exercise all three seat and camera choices and both locales; verify cold
   autosave restore, menu gameplay lifecycle, trusted input, picture decode AND
   stage-hold removal before screenshots. Test advertised interstitial
   transitions with the SDK mock and real draft separately where feasible.
7. Only a verified archive may replace the existing Yandex draft. No moderation,
   publication or main merge before explicit owner approval and full release
   checks. Draft CI is targeted; the full route matrices remain required before
   release.

This profile intentionally prioritizes the complete first episode; later
illustrations retain the existing compact/baseline export floor. The original
art, audio, narrative choices, English translation and source proofs must stay
intact. No external storage is required for this packaging route.
