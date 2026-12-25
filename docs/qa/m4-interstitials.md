# Ordinary interstitials (owner-authorized 2026-12-25)

## Contract
The owner confirmed commercial distribution rights to the originally generated illustrations/references and eight original music tracks, and requested ordinary ads between episodes plus a few unobtrusive additional pauses. Owner declaration is not an independent legal/security review.

- Nine canonical episode transitions (EP02 through EP10, with four route entry scenes sharing EP08). Six supplemental safe scene entrances only. No timer-triggered overlay, startup ad requested by game, choice paywall, rewarded ads, IAP, authored text or asset changes.
- Five-minute initial grace and minimum five minutes between attempts, at most two attempts in a rolling 15 minutes. A valid forward boundary is consumed even if skipped. No-fill/error never retries, and browser-session storage prevents replay after reload; missing storage falls back to in-memory state.
- Only a committed forward reader control advancing to a selected entry can request an ad. Restore, Back, rerender, hidden page, menu and unrelated dialogue do not trigger it. Advertisement never guards a decision or obstructs continuing if the SDK is absent.
- The author-owned policy receives only the ordinary fullscreen capability from Ludory's derived Yandex bootstrap. No managed shell or runtime source changes, no trust reassignment, VK build does not use this Yandex capability. Existing SDK lifecycle pauses host/input and author soundtrack before request, scoped lease on open and terminal release; overlapping platform pause is not resumed prematurely.
- Preserve the prior no-ads archive/evidence. Rebuild exact local candidate, prove package content, mock SDK through real browser controls, and run complete exact-head CI. Real Yandex preview, platform configuration, moderation and publication are distinct; no external upload or publish without next specific approval.

References: [Yandex SDK ads](https://yandex.ru/dev/games/doc/ru/sdk/sdk-adv), [placement requirements](https://yandex.ru/dev/games/doc/ru/requirements/4/4), [pause/resume](https://yandex.ru/dev/games/doc/ru/sdk/sdk-events), reviewed 2026-12-25.
