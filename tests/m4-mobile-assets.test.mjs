import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { validateMobileAssets } from '../tools/m4-build-presentation.mjs';
import {
  originalCgComposition,
  originalCgDesktopMediaForSource,
  originalCgMobileMode,
  originalCgSource,
} from '../game-studio/src/ui/original-game-ui.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const studio = join(root, 'game-studio');
const mobile = JSON.parse(readFileSync(join(root, 'docs/migration/m4-mobile-assets.json'), 'utf8'));
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

const active = new Map(mobile.entries.map(entry => [entry.desktopMediaId, entry]));

test('mobile provenance admits only explicit portrait sources and preserves their bytes', () => {
  assert.equal(mobile.schemaVersion, 1);
  assert.equal(mobile.sourceCommit, '1e775f1fcd5269b2574b5a120a1f4f6f716ebb8c');
  assert.equal(mobile.mobileBreakpoint, 680);
  assert.equal(mobile.entries.length, 489 + newlyRestored.length);
  assert.deepEqual([...active.keys()].sort(), [
    'damir-coffee-cg', 's07-kitchen-cards', 's07-kitchen-pasta',
    's26-alice-choice', 's26-damir-choice', 's26-eric-choice', 's26-nick-choice',
    's38-alice-nick-ordinary-day', 's39-alice-damir-cafe', 's39-alice-damir-cafe-walk',
    's05-bakery-pastries', 's66-terrace-eric-talk', 's15-lagoon-nick-talk', 's19-hofn-pool-camera-free', 's66-greenhouse-team', 's03-damir-waterfront-talk', 's33-nick-hotel-confrontation', 's53-akureyri-pool-tea', 's06-trailhead-thermos', 's08-corridor-nick-missing-boot', 's05-bakery-order-wait', 's65-midnight-eric-alice', 's04-guesthouse-group-playback', 's06-eric-alice-before-touch', 's66-nick-terrace-tea-offer', 's08-roadside-object-interviews', 's13-trail-team-discussion', 's19-pool-lobby-reflections', 's03-damir-city-crossing', 's65-guesthouse-locked-kitchen', 's65-first-grocery-shop', 's65-corridor-improvised-dinner', 's26-eric-car-conversation', 's26-nick-steps-conversation', 's26-damir-entrance-conversation', 's09-van-morning-conversation', 's09-skogafoss-shelter-conversation', 's09-skogafoss-eric-remembered-road', 's09-skogafoss-nick-missed-frame', 's09-skogafoss-damir-tea', 's09-skogafoss-found-mitten', 's12-vik-guesthouse-towel-game', 's12-vik-stationery-notebook', 's12-vik-street-draft-conversation', 's08-guesthouse-staircase-conversation', 's08-corridor-interview-invitation', 's08-roadside-nick-tripod-interview', 's08-roadside-nick-spinning-top', 's08-roadside-group-recording-review', 's19-hofn-street-neutral-conversation', 's19-hofn-nick-consensual-kiss', 's19-hofn-nick-consensual-hug', 's19-hofn-nick-playful-street-dance', 's13-skaftafell-notebook-remembered-voices', 's13-skaftafell-trail-coordination', 's13-skaftafell-damir-paper-map', 's66-hveragerdi-alice-first-paragraph', 's66-terrace-alice-accepted-tea', 's14-skaftafell-chosen-walking-pace', 's61-hofn-marina-phone-call', 's61-hofn-ragna-cafe-conversation', 's61-hofn-ragna-cafe-counter', 's61-hofn-alice-ceramic-cup', 's58-seydisfjordur-group-grocery-walk', 's58-seydisfjordur-group-grocery-shopping', 's58-damir-sorting-potatoes', 's58-damir-crooked-potato', 's58-eric-asks-about-bread', 's58-eric-bread-memory', 's58-nick-choosing-herbs', 's58-nick-parsley-beard', 's58-nick-parsley-in-basket', 's58-alice-salt-noticeboard', 's58-group-checkout-community-note', 's58-seydisfjordur-evening-conversation', 's16-damir-guesthouse-quiet-request', 's16-damir-guesthouse-respectful-space', 's16-damir-guesthouse-whale-tea', 's16-damir-guesthouse-tea-return', 's16-guesthouse-daylight-arrival', 's55-shum-first-step-corrected', 's03-damir-pharmacy-purchases', 's03-damir-pharmacy-receipt', 's03-damir-alice-separate-walk', 's04-eric-alice-windy-car-door', 's04-guesthouse-parking-wait', 's04-guesthouse-luggage-unload', 's04-guesthouse-doorway-arrival', 's04-alice-guesthouse-empty-draft', 's05-bakery-camera-on-chair', 's05-bakery-camera-on-floor', 's05-bakery-bread-order-counter', 's05-bakery-exit-to-van', 's26-alice-group-decision', 's20-damir-alice-grain-choice', 's20-damir-fish-postcard', 's20-damir-apartment-wall-phone', 's20-damir-alice-bag-space', 's20-alice-independent-bag-lift', 's20-damir-corrected-shopping-list', 's20-alice-damir-breakfast-chat', 's03-alice-private-message-entry', 's03-group-dinner-ordinary-greeting', 's03-alice-damir-walk-to-pharmacy', 's03-alice-damir-silent-green-crossing', 's07-nick-wet-sleeve-footage', 's07-nick-yellow-hat-on-hook', 's07-yellow-hat-signal-equipment', 's07-alice-own-photo-choice', 's07-group-self-timer-photo', 's07-private-photo-exchange-nick', 's07-alice-keeps-private-notebook', 's07-nick-cropped-video-consent', 's07-alice-eric-group-photo-review', 's07-nick-asks-before-camera', 's07-eric-nick-kitchen-callback', 's07-nick-announces-pasta', 's07-nick-makes-space-at-stove', 's66-damir-returns-scarf', 's66-eric-offers-two-wipes', 's66-alice-writes-marina-first-lines', 's66-alice-terrace-eric-phone-call', 's66-alice-sugar-nick-yellow-hat', 's66-alice-saves-ace-notebook', 's66-folded-note-under-door', 's66-alice-clips-hat-scarf-note', 's66-alice-joins-doorway-planning', 's66-alice-quiet-terrace-alone', 's66-damir-shows-three-friends-photo', 's66-damir-alice-two-clean-mugs', 's19-nick-offers-dance-before-contact', 's19-alice-private-reflections-photo', 's19-alice-nick-water-no-photo', 's19-alice-finds-locker-wristband', 's19-alice-nick-guesthouse-threshold', 's19-nick-stops-at-corner-alice-walks-alone', 's19-alice-nick-leave-pool-reflections', 's19-nick-saves-empty-trail-edit', 's19-nick-offers-tea-laptop-closed', 's19-alice-shows-private-photo-in-own-hands', 's19-alice-nick-joke-unrecorded-film-title', 's19-nick-offers-bread-not-recording', 's19-group-breakfast-ordinary-conversation', 's19-alice-nick-choose-cafe-by-bread', 's19-nick-packs-camera-before-bakery', 's19-nick-asks-to-enter-kitchen', 's19-alice-keeps-impossible-film-title-note', 's19-alice-nick-sincere-tea-across-table', 's30-alice-damir-clinic-interview-letter', 's30-alice-damir-lunch-no-premature-promise', 's30-alice-damir-leave-cafe-no-new-agreement', 's30-damir-corrects-chocolate-filling', 's30-alice-damir-share-earbuds-new-song', 's30-alice-damir-exchange-horse-postcard-sheep-socks', 's10-alice-eric-waterfall-proof-postcard', 's10-eric-returns-erased-waterfall-postcard', 's10-alice-eric-road-song-unsalted-nuts', 's13-vik-group-road-sandwich-breakfast', 's13-vik-nick-packs-camera-before-trail', 's13-skaftafell-water-and-sound-coordination', 's13-skaftafell-alice-nick-gravel-sound', 's13-skaftafell-alice-unsent-draft', 's13-skaftafell-eric-checks-return-sign', 's13-return-alice-damir-nick-grocery-sorting', 's13-return-damir-offers-chocolate', 's13-eric-alice-closes-private-notebook', 's13-nick-waves-to-child-camera-capped', 's13-damir-holds-notebook-page-at-alice-request', 's14-eric-wet-glove-humor-before-contact', 's14-alice-helps-eric-wet-glove-sleeve', 's14-group-agrees-return-time-at-bench', 's14-skaftafell-sunlight-overlook-chosen-pace', 's14-nick-shows-sound-notes-at-van', 's14-group-water-check-at-van', 's14-van-damir-front-nick-headphones-alice-notebook', 's14-short-route-listen-to-stream-not-record', 's14-alice-shows-eric-bird-tracks-photo', 's14-alice-initiates-unplanned-evening-walk', 's15-nick-wants-to-walk-before-recording', 's15-nick-chooses-battery-camera-on-rail', 's15-damir-alice-share-bun-halves-at-van', 's15-van-nick-asks-eric-audio-consent', 's15-alice-closes-private-draft-in-van', 's15-evening-alice-eric-bird-field-guide', 's15-evening-alice-eric-walk-to-lamp', 's15-observed-alice-shows-notebook-line', 's15-privacy-alice-carries-case-nick-notebook', 's15-shared-file-nick-trims-alice-receipt', 's61-alice-rejoins-group-with-cup-parcel', 's61-eric-passes-bread-damir-clears-table', 's61-alice-recovers-windblown-edit-page', 's61-alice-pauses-at-guesthouse-choice', 's61-alice-messages-group-before-solo-walk', 's61-alice-eats-bun-alone-on-bench', 's61-alice-browses-used-book-shelf', 's61-alice-packs-blue-cup-and-sends-paragraph', 's61-alice-morning-friend-reply', 's61-alice-bun-at-cafe-window', 's65-damir-kind-word-at-doorway', 's65-alice-revises-private-notebook', 's11-group-walks-woman-to-bus-stop', 's11-nick-front-seat-and-alice-note', 's18-eric-brings-two-thermoses', 's18-alice-takes-second-thermos', 's49-eric-invites-alice-before-dance', 's38-alice-nick-museum-family-photo', 's38-nick-addresses-glove-envelope', 's65-alice-midnight-stair-descent', 's38-nick-offers-two-museum-tickets', 's09-damir-notices-van-before-tea', 's09-nick-jokes-about-failed-view', 's09-group-approaches-wind-shelter', 's09-mother-ties-child-shoelace', 's09-alice-pauses-midway-on-stairs', 's09-boy-recovers-mitten-and-waves', 's09-alice-records-different-observations', 's09-alice-writes-editor-draft-in-van', 's09-alice-phone-away-road-to-vik', 's09-eric-offers-dry-napkin', 's26-alice-crosses-out-opening-line', 's26-alice-eric-honest-doorframe-answer', 's26-eric-leaves-first-after-answer', 's26-alice-nick-honest-sink-answer', 's26-alice-reflects-on-own-principle', 's26-alice-damir-cups-and-separate-rooms', 's26-alice-returns-house-eric-stays-car', 's26-damir-holds-door-for-hostess', 's26-damir-lets-alice-enter-first', 's38-alice-reflects-on-ordinary-day', 's38-alice-invites-nick-ordinary-weekend', 's38-alice-declines-weekend-promise', 's38-nick-posts-glove-alice-keeps-receipt', 's38-alice-nick-coffee-weather-joke', 's38-alice-nick-exchange-two-used-books', 's38-alice-nick-ordinary-walk-after-choice', 's38-alice-nick-respect-recording-boundary', 's55-alice-damir-water-pause-after-riding', 's55-damir-adjusts-shum-saddle', 's55-alice-shows-damir-shum-photo', 's55-damir-removes-gloves-and-asks-music', 's55-group-reunites-at-farm-gates', 's55-damir-whistles-familiar-melody-at-gates', 's55-horse-postcard-and-sheep-socks-callback', 's59-group-sandwiches-and-napkins-in-van', 's59-group-debates-road-song-with-keys', 's59-group-sings-childhood-tunes', 's59-alice-saves-inga-repaired-boardwalk-photo', 's42-nick-bakery-phone-put-away', 's42-alice-reflects-before-future-decision', 's42-alice-tentatively-plans-meeting', 's42-alice-declines-to-promise-next-meeting', 's42-alice-gives-honest-ending-answer', 's42-alice-leaves-cafe-after-honest-answer', 's42-group-laughs-together-at-evening-table', 's54-nick-confesses-on-guesthouse-porch', 's54-alice-accepts-nick-invitation-camera-free', 's54-alice-sings-quietly-for-nick', 's54-group-applauds-at-karaoke-table', 's54-nick-recalls-camera-free-coffee', 's54-nick-shows-bookmark-in-bird-book', 's37-eric-explains-weather-log-in-fishing-museum', 's37-alice-reflects-after-honest-conversation', 's37-alice-eric-enter-separate-guesthouse-rooms', 's37-alice-eric-early-walk-with-one-thermos', 's37-nick-asks-for-more-late-breakfast', 's37-friends-laugh-over-missing-hat', 's37-eric-asks-when-alice-is-ready', 's37-alice-eric-discuss-shared-day-expectations', 's37-alice-eric-invent-a-silly-game-rule', 's37-eric-shows-sister-gift-message', 's48-final-breakfast-with-icelandic-cookbook', 's48-third-candid-group-self-timer-photo', 's48-alice-invites-friends-to-meet-again', 's48-alice-shows-shum-photo-to-nick-and-damir', 's48-eric-returns-alices-paper-bookmark', 's48-alice-remembers-nick-film-title', 's48-group-laughs-camera-free-walk-memory', 's48-eric-asks-about-alices-solo-cafe-hour', 's57-alice-damir-stairway-morning-coffee', 's57-alice-damir-walk-to-harbor-at-dawn', 's57-alice-damir-watch-sunrise-on-stone-step', 's57-alice-suggests-breakfast-together', 's57-alice-initiates-harbor-kiss', 's57-alice-hugs-damir-and-wants-to-meet-again', 's57-alice-damir-return-with-no-new-promises', 's57-nick-finds-charger-in-guesthouse-hall', 's57-alice-damir-laugh-about-neighbors-dog', 's21-ragna-labels-towels-as-alice-posts-note', 's21-alice-crosses-out-soup-receipt-note', 's21-four-friends-own-activities-after-alices-walk', 's21-alice-reads-marinas-morning-reply', 's21-alice-reviews-own-edits-with-private-notebook-closed', 's21-alice-texts-friend-without-photo', 's21-alice-marks-bookstore-on-personal-map', 's39-alice-reflects-without-rewriting-the-past', 's39-damir-respects-no-renewed-romance', 's39-alice-damir-share-everyday-stories', 's39-alice-sets-alarm-for-morning-meeting', 's39-damir-gives-plans-in-advance', 's39-damir-offers-separate-day-without-reproach', 's39-alice-invites-damir-to-try-cafe-dish', 's39-alice-damir-repeat-unfamiliar-refrain', 's39-alice-damir-musical-postcard-shop', 's39-damir-invites-alice-to-buy-bread', 's38-alice-nick-camera-free-square-bench', 's53-nick-enjoys-warm-cinnamon-bun-without-phone', 's53-nick-shows-confirmation-of-private-footage-deletion', 's53-alice-reflects-without-new-promises', 's53-alice-nick-choose-strange-city-postcard', 's53-nick-tells-eric-lost-glove-story-at-dinner', 's53-alice-receives-photo-of-empty-memory-card-at-night', 's53-alice-nick-discuss-future-coffee-without-filming-plans', 's53-nick-closes-alices-novel-after-book-exchange', 's62-alice-announces-a-day-of-her-own-to-group', 's62-alice-sits-alone-at-quiet-pool', 's62-alice-reflects-on-choosing-her-own-pace', 's62-alice-adds-line-to-unsent-letter', 's62-alice-has-unhurried-breakfast-before-bookstore', 's62-alice-receives-friends-new-kettle-photo', 's62-alice-enjoys-hot-bun-with-phone-put-away', 's62-alice-shows-group-cookbook-recipe-at-dinner', 's28-alice-leads-marked-trail-at-fork', 's28-alice-asks-eric-to-lead-return-path', 's28-eric-reveals-folded-backup-map', 's28-alice-eric-read-parking-sign-together', 's28-eric-offers-alice-dry-socks-at-van', 's28-alice-eric-dance-two-steps-at-car', 's28-alice-eric-sit-quietly-beside-car', 's18-host-pins-alices-safe-detour-diagram', 's18-four-friends-pack-in-hall-before-morning-departure', 's18-eric-asks-about-tomorrows-seat-without-pressure', 's18-eric-thanks-alice-for-detour-notebook', 's18-eric-returns-scarf-and-notes-song-on-map', 's18-alice-eric-return-walk-without-handholding', 's18-alice-eric-polite-goodbye-at-guesthouse-door', 's18-eric-selects-saved-song-for-future-drive', 's60-blackout-dinner-damir-discovers-lemon-on-bread', 's60-four-friends-show-intact-souvenirs-during-blackout', 's60-group-reacts-to-intact-wooden-bird-talisman', 's60-alice-repairs-wooden-bird-head-with-tape', 's60-nick-presents-crooked-napkin-route-to-alice', 's60-alice-shares-four-uneven-chocolate-pieces', 's36-alice-puts-found-glove-in-van-door-pocket', 's36-damir-brings-coffee-while-eric-rests-at-garage', 's36-mechanic-explains-resolved-tire-puncture', 's36-alice-reflects-how-to-spend-repair-wait', 's36-group-organizes-coffee-while-eric-talks-to-mechanic', 's36-alice-writes-private-observations-during-repair-wait', 's36-group-visits-small-cafe-after-repair-walk', 's36-group-talks-about-radio-with-repair-receipt', 's56-alice-chooses-slow-dance-with-damir', 's56-alice-keeps-new-evening-without-promises', 's56-damir-wet-sleeve-drips-near-alices-boot', 's56-alice-damir-pause-at-hotel-door-without-promises', 's56-damir-points-out-cafe-for-future-food-stop', 's56-alice-damir-laugh-about-new-chorus', 's56-group-listens-to-music-on-paused-route', 's25-three-friends-offer-alice-independent-trip', 's25-damir-holds-door-as-alice-reaches-for-jacket', 's25-alice-records-hostess-after-permission-at-smokehouse', 's25-nick-shows-alice-producer-reply-with-damir', 's25-alice-returns-eric-course-page-with-two-questions', 's25-eric-shows-alice-two-course-testing-messages', 's12-alice-damir-yield-at-shared-corridor-basin', 's12-nick-places-folded-towels-and-hostess-thanks', 's12-alice-writes-promised-action-in-notebook-alone', 's12-alice-notes-bus-route-after-damir-points', 's12-damir-holds-cafe-door-alice-zips-jacket', 's12-alice-walks-back-to-guesthouse-alone', 's12-alice-damir-chosen-ten-minute-hot-chocolate', 's34-alice-reads-marina-morning-letter-uneasy', 's34-damir-shares-clinic-date-and-own-decision', 's34-alice-walks-alone-with-coffee-phone-pocket', 's34-damir-leaves-toward-stairs-alice-chosen-pause', 's34-closed-route-group-discusses-tomorrow-opposite-sides', 's34-alice-rewrites-article-on-floor-beside-suitcase', 's43-alice-chooses-modern-city-book-in-bookstore', 's43-alice-reviews-and-finishes-editorial-letter', 's43-group-dinner-empty-harbor-frame-and-tea', 's43-alice-independent-evening-before-choice', 's43-alice-tells-acquaintance-about-road-and-pauses', 's43-alice-walks-city-alone-with-phone-off', 's23-group-returns-to-van-bread-four-cups-gull-joke', 's23-alice-confirms-tomorrow-smokehouse-visit-by-phone', 's23-alice-closes-laptop-after-marina-reply', 's23-alice-saves-draft-and-sets-tomorrow-reminder', 's32-alice-asks-time-apart-eric-listens', 's32-eric-gives-alice-bun-bag-without-pressure', 's32-alice-honest-ending-no-shared-winter-promise', 's32-eric-leaves-forgotten-scarf-by-closed-door', 's32-alice-notes-time-place-and-cooled-bun-only', 's33-alice-nick-review-earlier-edit-and-set-limits', 's33-nick-closes-laptop-before-rework', 's33-alice-reads-closed-access-confirmation-on-own-time', 's33-alice-nick-silent-shared-van-after-deletion', 's33-alice-takes-time-before-group-dinner', 's41-four-friends-arrive-reykjavik-luggage-thermos', 's41-four-friends-camera-free-waterfront-walk', 's41-alice-solo-hot-chocolate-without-editor-messages', 's41-alice-reflects-on-facts-before-editor-call', 's49-alice-eric-cold-lakeshore-single-lamp-reflection', 's49-eric-returns-alices-scarf-at-stairs-goodnight', 's49-alice-initiates-dance-familiar-melody-callback', 's49-eric-invites-alice-to-window-seat-quiet-callback', 's50-eric-shows-childhood-potato-flatbread-recipe', 's50-alice-writes-private-line-on-postcard', 's50-eric-keeps-paper-bird-motif-bookmark', 's50-eric-recalls-sister-changing-game-rules', 's50-eric-signs-postcard-for-sister-with-wooden-bird', 's63-violinist-writes-melody-on-alice-ticket', 's63-nick-smiles-alice-returns-concert-with-tea', 's63-alice-sets-alarm-after-group-departure-message', 's63-alice-keeps-concert-ticket-in-book-private-note', 's63-alice-notes-next-music-venue-from-local-woman', 's24-nick-brief-hand-assistance-off-low-pier-planks', 's24-nick-invites-camera-free-evening-without-answer-now', 's24-alice-confirms-smokehouse-question-on-walk-home', 's22-nick-records-consented-luggage-unload-at-seydisfjordur', 's22-alice-eric-evening-seydisfjordur-fishing-harbor-walk', 's22-alice-quiet-road-request-after-dinner-memory', 's29-alice-speaks-to-nick-with-camera-on-bench', 's29-nick-offers-alice-usb-card-reader-at-van', 's29-alice-picks-absurd-puffin-postcard-nick-matches-stamp', 's29-alice-films-nick-unposed-face-in-wind', 's52-cafe-owner-offers-unrelated-small-child-mitten', 's52-alice-recognizes-similar-puffin-postcard-callback', 's52-nick-sees-small-empty-photo-frame-silent-film-callback', 's64-alice-rereads-proposal-at-guesthouse-before-send', 's64-alice-marks-week-without-travel-on-trail', 's64-nick-passes-hostess-note-alice-keeps-her-book', 's40-alice-smiles-and-closes-laptop-after-writing', 's40-alice-notes-band-name-for-herself', 's40-alice-smiles-at-friends-walk-coffee-reply', 's08-alice-returns-to-private-notebook-two-observations', 's08-alice-looks-back-damir-closes-overfull-backpack', 's08-alice-damir-laugh-with-two-coffee-mugs-by-window', 's35-alice-reads-problematic-editorial-draft-in-cafe', 's35-alice-receives-editor-new-angle-message', 's51-alice-finds-handdrawn-honest-card-agreement', 's51-alice-reflects-before-return-to-reykjavik', 's02-nick-shares-half-bun-as-group-leaves-cafe', 's17-alice-considers-four-coats-in-hofn-hall', 's31-alice-asks-host-and-saves-bakery-address', 's45-alice-nick-consensual-forehead-touch-after-kiss', 's01-alice-carousel-phone', 's01-alice-nick-first-meeting', 's01-alice-nick-suitcase-off-belt', 's01-alice-eric-nick-arrival', 's01-four-friends-damir-coffee-reunion', 's01-alice-eric-front-seat', 's01-alice-nick-back-seat', 's01-alice-damir-back-seat', 's02-eric-nick-radio-dialogue', 's02-damir-appointment-in-van', 's02-alice-calls-editor-at-cafe', 's02-group-interview-at-cafe', 's02-cafe-damir-tension', 's02-eric-damir-van-conversation', 's02-cafe-eric-map-and-alice-notes', 's02-cafe-alice-damir-respects-boundaries', 's03-alice-editor-morning-call', 's03-alice-career-notebook', 's02-alice-route-map-in-van', 's04-damir-hat-joke', 's04-nick-camera-away', 's04-nick-asks-camera-consent', 's65-nick-asks-photo-permission', 's65-midnight-four-friends-laugh', 's65-alice-eric-private-pause', 's65-barefoot-nick-enters', 's04-alice-reviews-consented-clip', 's04-four-friends-timer-photo', 's65-nick-accidental-frame-consent', 's65-damir-arrives-with-nuts', 's65-eric-bun-before-sharing', 's65-alice-photographs-sign', 's65-group-cleans-unlocked-kitchen', 's04-four-friends-windy-trail', 's04-group-discovers-red-mitten', 's04-return-van-quiet-conversation', 's04-nick-holds-lost-mitten', 's04-alice-eric-overheard-question', 's04-alice-nick-water-path', 's04-nick-shows-mitten-frame', 's04-damir-alice-walk-conversation', 's04-four-friends-chocolate-bench', 's04-mitten-left-on-post', 's04-return-van-nick-wakes', 's04-alice-damir-understood-silence',
    ...newlyRestored.map(entry => entry.id),
  ].sort());
  for (const entry of mobile.entries) {
    assert.equal(entry.status, 'accepted', `${entry.id}: technical admission missing`);
    assert.ok(entry.licenseEvidence?.license, `${entry.id}: license evidence missing`);
    assert.equal(entry.licenseEvidence.sha256, entry.sha256, `${entry.id}: rights SHA mismatch`);
    assert.match(entry.sha256, /^[0-9a-f]{64}$/);
    assert.match(entry.dimensions, /^\d+x\d+$/);
    const bytes = readFileSync(join(studio, entry.portraitPath));
    assert.equal(sha256(bytes), entry.sha256, `${entry.id}: imported PNG changed`);
    assert.deepEqual({ width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }, (() => {
      const [width, height] = entry.dimensions.split('x').map(Number);
      return { width, height };
    })(), `${entry.id}: dimensions changed`);
    if (entry.sourceKind.startsWith('pinned')) {
      assert.match(entry.sourceBlobSha, /^[0-9a-f]{40}$/);
      assert.equal(entry.admissionEvidence.sourceBlobSha, entry.sourceBlobSha);
    } else {
      assert.equal(entry.sourceBlobSha, null);
      assert.ok(entry.referenceSources?.length, `${entry.id}: generated source references missing`);
      assert.equal(
        entry.artStatus,
        entry.id === 's39-alice-damir-cafe-walk-portrait' ? 'approved-independent' : 'pending-independent-review',
        `${entry.id}: independent art gate unexpectedly changed`,
      );
      assert.equal(entry.admissionEvidence.sourceCommit, mobile.sourceCommit, `${entry.id}: admission commit mismatch`);
      assert.ok(entry.admissionEvidence.verification, `${entry.id}: admission verification missing`);
    }
  }
  const walk = active.get('s39-alice-damir-cafe-walk');
  assert.equal(walk.artStatus, 'approved-independent');
  assert.equal(mobile.entries.filter(entry => entry.artStatus === 'pending-independent-review').length, 482,
    'S03, S38 and S39 café still await independent art approval');
  assert.equal(walk.sha256, '815361d1236108ff64644d33bf56bc1c477977a7d4e68ed7de78fef41d9060fe');
  assert.equal(walk.referenceSources[0].sha256, '229f4d2898d66f135e027d6d871517363174c4e40c9fc580dbcf1fe0163f282e');
  assert.equal(walk.referenceSources[0].sourceBlobSha, 'bd7be888ae455d686618935c30ad306c742967ff');
});

test('rejected original portraits stay explicit and S39 walk portrait is connected source-bound', () => {
  assert.deepEqual(mobile.rejectedCandidates.map(entry => entry.id).sort(), [
    's03-editor-call-damir-portrait-original',
    's38-alice-nick-ordinary-day-portrait-original',
    's39-alice-damir-cafe-portrait-original',
  ].sort());
  assert.ok(mobile.rejectedCandidates.every(entry => entry.artStatus === 'rejected-crop'));
  assert.deepEqual(mobile.fallbacks, []);
  assert.equal(originalCgSource('vis-s39-alice-damir-cafe-walk.png', 390), 'vis-s39-alice-damir-cafe-walk-portrait.png');
  assert.equal(originalCgMobileMode('vis-s39-alice-damir-cafe-walk.png', 390), 'portrait');
  assert.equal(originalCgComposition('vis-s39-alice-damir-cafe-walk.png'), 'a2-s39');
});

test('responsive source mapping switches without changing the authored desktop source', () => {
  const cases = [
    ['vis-s45-alice-nick-consensual-forehead-touch-after-kiss.png', 'vis-s45-alice-nick-consensual-forehead-touch-after-kiss-portrait.png', 'a1-portrait-original'],
    ['vis-s31-alice-asks-host-and-saves-bakery-address.png', 'vis-s31-alice-asks-host-and-saves-bakery-address-portrait.png', 'a1-portrait-original'],
    ['vis-s17-alice-considers-four-coats-in-hofn-hall.png', 'vis-s17-alice-considers-four-coats-in-hofn-hall-portrait.png', 'a1-portrait-original'],
    ['vis-s02-nick-shares-half-bun-as-group-leaves-cafe.png', 'vis-s02-nick-shares-half-bun-as-group-leaves-cafe-portrait.png', 'a1-portrait-original'],
    ['vis-s51-alice-reflects-before-return-to-reykjavik.png', 'vis-s51-alice-reflects-before-return-to-reykjavik-portrait.png', 'a1-portrait-original'],
    ['vis-s51-alice-finds-handdrawn-honest-card-agreement.png', 'vis-s51-alice-finds-handdrawn-honest-card-agreement-portrait.png', 'a1-portrait-original'],
    ['vis-s35-alice-receives-editor-new-angle-message.png', 'vis-s35-alice-receives-editor-new-angle-message-portrait.png', 'a1-portrait-original'],
    ['vis-s35-alice-reads-problematic-editorial-draft-in-cafe.png', 'vis-s35-alice-reads-problematic-editorial-draft-in-cafe-portrait.png', 'a1-portrait-original'],
    ['vis-s08-alice-damir-laugh-with-two-coffee-mugs-by-window.png', 'vis-s08-alice-damir-laugh-with-two-coffee-mugs-by-window-portrait.png', 'a1-portrait-original'],
    ['vis-s08-alice-looks-back-damir-closes-overfull-backpack.png', 'vis-s08-alice-looks-back-damir-closes-overfull-backpack-portrait.png', 'a1-portrait-original'],
    ['vis-s08-alice-returns-to-private-notebook-two-observations.png', 'vis-s08-alice-returns-to-private-notebook-two-observations-portrait.png', 'a1-portrait-original'],
    ['vis-s40-alice-smiles-at-friends-walk-coffee-reply.png', 'vis-s40-alice-smiles-at-friends-walk-coffee-reply-portrait.png', 'a1-portrait-original'],
    ['vis-s40-alice-notes-band-name-for-herself.png', 'vis-s40-alice-notes-band-name-for-herself-portrait.png', 'a1-portrait-original'],
    ['vis-s40-alice-smiles-and-closes-laptop-after-writing.png', 'vis-s40-alice-smiles-and-closes-laptop-after-writing-portrait.png', 'a1-portrait-original'],
    ['vis-s64-nick-passes-hostess-note-alice-keeps-her-book.png', 'vis-s64-nick-passes-hostess-note-alice-keeps-her-book-portrait.png', 'a1-portrait-original'],
    ['vis-s64-alice-marks-week-without-travel-on-trail.png', 'vis-s64-alice-marks-week-without-travel-on-trail-portrait.png', 'a1-portrait-original'],
    ['vis-s64-alice-rereads-proposal-at-guesthouse-before-send.png', 'vis-s64-alice-rereads-proposal-at-guesthouse-before-send-portrait.png', 'a1-portrait-original'],
    ['vis-s52-nick-sees-small-empty-photo-frame-silent-film-callback.png', 'vis-s52-nick-sees-small-empty-photo-frame-silent-film-callback-portrait.png', 'a1-portrait-original'],
    ['vis-s52-alice-recognizes-similar-puffin-postcard-callback.png', 'vis-s52-alice-recognizes-similar-puffin-postcard-callback-portrait.png', 'a1-portrait-original'],
    ['vis-s52-cafe-owner-offers-unrelated-small-child-mitten.png', 'vis-s52-cafe-owner-offers-unrelated-small-child-mitten-portrait.png', 'a1-portrait-original'],
    ['vis-s29-alice-films-nick-unposed-face-in-wind.png', 'vis-s29-alice-films-nick-unposed-face-in-wind-portrait.png', 'a1-portrait-original'],
    ['vis-s29-alice-picks-absurd-puffin-postcard-nick-matches-stamp.png', 'vis-s29-alice-picks-absurd-puffin-postcard-nick-matches-stamp-portrait.png', 'a1-portrait-original'],
    ['vis-s29-nick-offers-alice-usb-card-reader-at-van.png', 'vis-s29-nick-offers-alice-usb-card-reader-at-van-portrait.png', 'a1-portrait-original'],
    ['vis-s29-alice-speaks-to-nick-with-camera-on-bench.png', 'vis-s29-alice-speaks-to-nick-with-camera-on-bench-portrait.png', 'a1-portrait-original'],
    ['vis-s22-alice-quiet-road-request-after-dinner-memory.png', 'vis-s22-alice-quiet-road-request-after-dinner-memory-portrait.png', 'a1-portrait-original'],
    ['vis-s22-alice-eric-evening-seydisfjordur-fishing-harbor-walk.png', 'vis-s22-alice-eric-evening-seydisfjordur-fishing-harbor-walk-portrait.png', 'a1-portrait-original'],
    ['vis-s22-nick-records-consented-luggage-unload-at-seydisfjordur.png', 'vis-s22-nick-records-consented-luggage-unload-at-seydisfjordur-portrait.png', 'a1-portrait-original'],
    ['vis-s24-alice-confirms-smokehouse-question-on-walk-home.png', 'vis-s24-alice-confirms-smokehouse-question-on-walk-home-portrait.png', 'a1-portrait-original'],
    ['vis-s24-nick-invites-camera-free-evening-without-answer-now.png', 'vis-s24-nick-invites-camera-free-evening-without-answer-now-portrait.png', 'a1-portrait-original'],
    ['vis-s24-nick-brief-hand-assistance-off-low-pier-planks.png', 'vis-s24-nick-brief-hand-assistance-off-low-pier-planks-portrait.png', 'a1-portrait-original'],
    ['vis-s63-alice-notes-next-music-venue-from-local-woman.png', 'vis-s63-alice-notes-next-music-venue-from-local-woman-portrait.png', 'a1-portrait-original'],
    ['vis-s63-alice-keeps-concert-ticket-in-book-private-note.png', 'vis-s63-alice-keeps-concert-ticket-in-book-private-note-portrait.png', 'a1-portrait-original'],
    ['vis-s63-alice-sets-alarm-after-group-departure-message.png', 'vis-s63-alice-sets-alarm-after-group-departure-message-portrait.png', 'a1-portrait-original'],
    ['vis-s63-nick-smiles-alice-returns-concert-with-tea.png', 'vis-s63-nick-smiles-alice-returns-concert-with-tea-portrait.png', 'a1-portrait-original'],
    ['vis-s63-violinist-writes-melody-on-alice-ticket.png', 'vis-s63-violinist-writes-melody-on-alice-ticket-portrait.png', 'a1-portrait-original'],
    ['vis-s50-eric-signs-postcard-for-sister-with-wooden-bird.png', 'vis-s50-eric-signs-postcard-for-sister-with-wooden-bird-portrait.png', 'a1-portrait-original'],
    ['vis-s50-eric-recalls-sister-changing-game-rules.png', 'vis-s50-eric-recalls-sister-changing-game-rules-portrait.png', 'a1-portrait-original'],
    ['vis-s50-eric-keeps-paper-bird-motif-bookmark.png', 'vis-s50-eric-keeps-paper-bird-motif-bookmark-portrait.png', 'a1-portrait-original'],
    ['vis-s50-alice-writes-private-line-on-postcard.png', 'vis-s50-alice-writes-private-line-on-postcard-portrait.png', 'a1-portrait-original'],
    ['vis-s50-eric-shows-childhood-potato-flatbread-recipe.png', 'vis-s50-eric-shows-childhood-potato-flatbread-recipe-portrait.png', 'a1-portrait-original'],
    ['vis-s49-eric-invites-alice-to-window-seat-quiet-callback.png', 'vis-s49-eric-invites-alice-to-window-seat-quiet-callback-portrait.png', 'a1-portrait-original'],
    ['vis-s49-alice-initiates-dance-familiar-melody-callback.png', 'vis-s49-alice-initiates-dance-familiar-melody-callback-portrait.png', 'a1-portrait-original'],
    ['vis-s49-eric-returns-alices-scarf-at-stairs-goodnight.png', 'vis-s49-eric-returns-alices-scarf-at-stairs-goodnight-portrait.png', 'a1-portrait-original'],
    ['vis-s49-alice-eric-cold-lakeshore-single-lamp-reflection.png', 'vis-s49-alice-eric-cold-lakeshore-single-lamp-reflection-portrait.png', 'a1-portrait-original'],
    ['vis-s41-alice-reflects-on-facts-before-editor-call.png', 'vis-s41-alice-reflects-on-facts-before-editor-call-portrait.png', 'a1-portrait-original'],
    ['vis-s41-alice-solo-hot-chocolate-without-editor-messages.png', 'vis-s41-alice-solo-hot-chocolate-without-editor-messages-portrait.png', 'a1-portrait-original'],
    ['vis-s41-four-friends-camera-free-waterfront-walk.png', 'vis-s41-four-friends-camera-free-waterfront-walk-portrait.png', 'a1-portrait-original'],
    ['vis-s41-four-friends-arrive-reykjavik-luggage-thermos.png', 'vis-s41-four-friends-arrive-reykjavik-luggage-thermos-portrait.png', 'a1-portrait-original'],
    ['vis-s33-alice-takes-time-before-group-dinner.png', 'vis-s33-alice-takes-time-before-group-dinner-portrait.png', 'a1-portrait-original'],
    ['vis-s33-alice-nick-silent-shared-van-after-deletion.png', 'vis-s33-alice-nick-silent-shared-van-after-deletion-portrait.png', 'a1-portrait-original'],
    ['vis-s33-alice-reads-closed-access-confirmation-on-own-time.png', 'vis-s33-alice-reads-closed-access-confirmation-on-own-time-portrait.png', 'a1-portrait-original'],
    ['vis-s33-nick-closes-laptop-before-rework.png', 'vis-s33-nick-closes-laptop-before-rework-portrait.png', 'a1-portrait-original'],
    ['vis-s33-alice-nick-review-earlier-edit-and-set-limits.png', 'vis-s33-alice-nick-review-earlier-edit-and-set-limits-portrait.png', 'a1-portrait-original'],
    ['vis-s32-alice-notes-time-place-and-cooled-bun-only.png', 'vis-s32-alice-notes-time-place-and-cooled-bun-only-portrait.png', 'a1-portrait-original'],
    ['vis-s32-eric-leaves-forgotten-scarf-by-closed-door.png', 'vis-s32-eric-leaves-forgotten-scarf-by-closed-door-portrait.png', 'a1-portrait-original'],
    ['vis-s32-alice-honest-ending-no-shared-winter-promise.png', 'vis-s32-alice-honest-ending-no-shared-winter-promise-portrait.png', 'a1-portrait-original'],
    ['vis-s32-eric-gives-alice-bun-bag-without-pressure.png', 'vis-s32-eric-gives-alice-bun-bag-without-pressure-portrait.png', 'a1-portrait-original'],
    ['vis-s32-alice-asks-time-apart-eric-listens.png', 'vis-s32-alice-asks-time-apart-eric-listens-portrait.png', 'a1-portrait-original'],
    ['vis-s23-alice-saves-draft-and-sets-tomorrow-reminder.png', 'vis-s23-alice-saves-draft-and-sets-tomorrow-reminder-portrait.png', 'a1-portrait-original'],
    ['vis-s23-alice-closes-laptop-after-marina-reply.png', 'vis-s23-alice-closes-laptop-after-marina-reply-portrait.png', 'a1-portrait-original'],
    ['vis-s23-alice-confirms-tomorrow-smokehouse-visit-by-phone.png', 'vis-s23-alice-confirms-tomorrow-smokehouse-visit-by-phone-portrait.png', 'a1-portrait-original'],
    ['vis-s23-group-returns-to-van-bread-four-cups-gull-joke.png', 'vis-s23-group-returns-to-van-bread-four-cups-gull-joke-portrait.png', 'a1-portrait-original'],
    ['vis-s43-alice-walks-city-alone-with-phone-off.png', 'vis-s43-alice-walks-city-alone-with-phone-off-portrait.png', 'a1-portrait-original'],
    ['vis-s43-alice-tells-acquaintance-about-road-and-pauses.png', 'vis-s43-alice-tells-acquaintance-about-road-and-pauses-portrait.png', 'a1-portrait-original'],
    ['vis-s43-alice-independent-evening-before-choice.png', 'vis-s43-alice-independent-evening-before-choice-portrait.png', 'a1-portrait-original'],
    ['vis-s43-group-dinner-empty-harbor-frame-and-tea.png', 'vis-s43-group-dinner-empty-harbor-frame-and-tea-portrait.png', 'a1-portrait-original'],
    ['vis-s43-alice-reviews-and-finishes-editorial-letter.png', 'vis-s43-alice-reviews-and-finishes-editorial-letter-portrait.png', 'a1-portrait-original'],
    ['vis-s43-alice-chooses-modern-city-book-in-bookstore.png', 'vis-s43-alice-chooses-modern-city-book-in-bookstore-portrait.png', 'a1-portrait-original'],
    ['vis-s34-alice-rewrites-article-on-floor-beside-suitcase.png', 'vis-s34-alice-rewrites-article-on-floor-beside-suitcase-portrait.png', 'a1-portrait-original'],
    ['vis-s34-closed-route-group-discusses-tomorrow-opposite-sides.png', 'vis-s34-closed-route-group-discusses-tomorrow-opposite-sides-portrait.png', 'a1-portrait-original'],
    ['vis-s34-damir-leaves-toward-stairs-alice-chosen-pause.png', 'vis-s34-damir-leaves-toward-stairs-alice-chosen-pause-portrait.png', 'a1-portrait-original'],
    ['vis-s34-alice-walks-alone-with-coffee-phone-pocket.png', 'vis-s34-alice-walks-alone-with-coffee-phone-pocket-portrait.png', 'a1-portrait-original'],
    ['vis-s34-damir-shares-clinic-date-and-own-decision.png', 'vis-s34-damir-shares-clinic-date-and-own-decision-portrait.png', 'a1-portrait-original'],
    ['vis-s34-alice-reads-marina-morning-letter-uneasy.png', 'vis-s34-alice-reads-marina-morning-letter-uneasy-portrait.png', 'a1-portrait-original'],
    ['vis-s12-alice-damir-chosen-ten-minute-hot-chocolate.png', 'vis-s12-alice-damir-chosen-ten-minute-hot-chocolate-portrait.png', 'a1-portrait-original'],
    ['vis-s12-alice-walks-back-to-guesthouse-alone.png', 'vis-s12-alice-walks-back-to-guesthouse-alone-portrait.png', 'a1-portrait-original'],
    ['vis-s12-damir-holds-cafe-door-alice-zips-jacket.png', 'vis-s12-damir-holds-cafe-door-alice-zips-jacket-portrait.png', 'a1-portrait-original'],
    ['vis-s12-alice-notes-bus-route-after-damir-points.png', 'vis-s12-alice-notes-bus-route-after-damir-points-portrait.png', 'a1-portrait-original'],
    ['vis-s12-alice-writes-promised-action-in-notebook-alone.png', 'vis-s12-alice-writes-promised-action-in-notebook-alone-portrait.png', 'a1-portrait-original'],
    ['vis-s12-nick-places-folded-towels-and-hostess-thanks.png', 'vis-s12-nick-places-folded-towels-and-hostess-thanks-portrait.png', 'a1-portrait-original'],
    ['vis-s12-alice-damir-yield-at-shared-corridor-basin.png', 'vis-s12-alice-damir-yield-at-shared-corridor-basin-portrait.png', 'a1-portrait-original'],
    ['vis-s25-eric-shows-alice-two-course-testing-messages.png', 'vis-s25-eric-shows-alice-two-course-testing-messages-portrait.png', 'a1-portrait-original'],
    ['vis-s25-alice-returns-eric-course-page-with-two-questions.png', 'vis-s25-alice-returns-eric-course-page-with-two-questions-portrait.png', 'a1-portrait-original'],
    ['vis-s25-nick-shows-alice-producer-reply-with-damir.png', 'vis-s25-nick-shows-alice-producer-reply-with-damir-portrait.png', 'a1-portrait-original'],
    ['vis-s25-alice-records-hostess-after-permission-at-smokehouse.png', 'vis-s25-alice-records-hostess-after-permission-at-smokehouse-portrait.png', 'a1-portrait-original'],
    ['vis-s25-damir-holds-door-as-alice-reaches-for-jacket.png', 'vis-s25-damir-holds-door-as-alice-reaches-for-jacket-portrait.png', 'a1-portrait-original'],
    ['vis-s25-three-friends-offer-alice-independent-trip.png', 'vis-s25-three-friends-offer-alice-independent-trip-portrait.png', 'a1-portrait-original'],
    ['vis-s56-group-listens-to-music-on-paused-route.png', 'vis-s56-group-listens-to-music-on-paused-route-portrait.png', 'a1-portrait-original'],
    ['vis-s56-alice-damir-laugh-about-new-chorus.png', 'vis-s56-alice-damir-laugh-about-new-chorus-portrait.png', 'a1-portrait-original'],
    ['vis-s56-damir-points-out-cafe-for-future-food-stop.png', 'vis-s56-damir-points-out-cafe-for-future-food-stop-portrait.png', 'a1-portrait-original'],
    ['vis-s56-alice-damir-pause-at-hotel-door-without-promises.png', 'vis-s56-alice-damir-pause-at-hotel-door-without-promises-portrait.png', 'a1-portrait-original'],
    ['vis-s56-damir-wet-sleeve-drips-near-alices-boot.png', 'vis-s56-damir-wet-sleeve-drips-near-alices-boot-portrait.png', 'a1-portrait-original'],
    ['vis-s56-alice-keeps-new-evening-without-promises.png', 'vis-s56-alice-keeps-new-evening-without-promises-portrait.png', 'a1-portrait-original'],
    ['vis-s56-alice-chooses-slow-dance-with-damir.png', 'vis-s56-alice-chooses-slow-dance-with-damir-portrait.png', 'a1-portrait-original'],
    ['vis-s36-group-talks-about-radio-with-repair-receipt.png', 'vis-s36-group-talks-about-radio-with-repair-receipt-portrait.png', 'a1-portrait-original'],
    ['vis-s36-group-visits-small-cafe-after-repair-walk.png', 'vis-s36-group-visits-small-cafe-after-repair-walk-portrait.png', 'a1-portrait-original'],
    ['vis-s36-alice-writes-private-observations-during-repair-wait.png', 'vis-s36-alice-writes-private-observations-during-repair-wait-portrait.png', 'a1-portrait-original'],
    ['vis-s36-group-organizes-coffee-while-eric-talks-to-mechanic.png', 'vis-s36-group-organizes-coffee-while-eric-talks-to-mechanic-portrait.png', 'a1-portrait-original'],
    ['vis-s36-alice-reflects-how-to-spend-repair-wait.png', 'vis-s36-alice-reflects-how-to-spend-repair-wait-portrait.png', 'a1-portrait-original'],
    ['vis-s36-mechanic-explains-resolved-tire-puncture.png', 'vis-s36-mechanic-explains-resolved-tire-puncture-portrait.png', 'a1-portrait-original'],
    ['vis-s36-damir-brings-coffee-while-eric-rests-at-garage.png', 'vis-s36-damir-brings-coffee-while-eric-rests-at-garage-portrait.png', 'a1-portrait-original'],
    ['vis-s36-alice-puts-found-glove-in-van-door-pocket.png', 'vis-s36-alice-puts-found-glove-in-van-door-pocket-portrait.png', 'a1-portrait-original'],
    ['vis-s60-alice-shares-four-uneven-chocolate-pieces.png', 'vis-s60-alice-shares-four-uneven-chocolate-pieces-portrait.png', 'a1-portrait-original'],
    ['vis-s60-nick-presents-crooked-napkin-route-to-alice.png', 'vis-s60-nick-presents-crooked-napkin-route-to-alice-portrait.png', 'a1-portrait-original'],
    ['vis-s60-alice-repairs-wooden-bird-head-with-tape.png', 'vis-s60-alice-repairs-wooden-bird-head-with-tape-portrait.png', 'a1-portrait-original'],
    ['vis-s60-group-reacts-to-intact-wooden-bird-talisman.png', 'vis-s60-group-reacts-to-intact-wooden-bird-talisman-portrait.png', 'a1-portrait-original'],
    ['vis-s60-four-friends-show-intact-souvenirs-during-blackout.png', 'vis-s60-four-friends-show-intact-souvenirs-during-blackout-portrait.png', 'a1-portrait-original'],
    ['vis-s60-blackout-dinner-damir-discovers-lemon-on-bread.png', 'vis-s60-blackout-dinner-damir-discovers-lemon-on-bread-portrait.png', 'a1-portrait-original'],
    ['vis-s18-eric-selects-saved-song-for-future-drive.png', 'vis-s18-eric-selects-saved-song-for-future-drive-portrait.png', 'a1-portrait-original'],
    ['vis-s18-alice-eric-polite-goodbye-at-guesthouse-door.png', 'vis-s18-alice-eric-polite-goodbye-at-guesthouse-door-portrait.png', 'a1-portrait-original'],
    ['vis-s18-alice-eric-return-walk-without-handholding.png', 'vis-s18-alice-eric-return-walk-without-handholding-portrait.png', 'a1-portrait-original'],
    ['vis-s18-eric-returns-scarf-and-notes-song-on-map.png', 'vis-s18-eric-returns-scarf-and-notes-song-on-map-portrait.png', 'a1-portrait-original'],
    ['vis-s18-eric-thanks-alice-for-detour-notebook.png', 'vis-s18-eric-thanks-alice-for-detour-notebook-portrait.png', 'a1-portrait-original'],
    ['vis-s18-eric-asks-about-tomorrows-seat-without-pressure.png', 'vis-s18-eric-asks-about-tomorrows-seat-without-pressure-portrait.png', 'a1-portrait-original'],
    ['vis-s18-four-friends-pack-in-hall-before-morning-departure.png', 'vis-s18-four-friends-pack-in-hall-before-morning-departure-portrait.png', 'a1-portrait-original'],
    ['vis-s18-host-pins-alices-safe-detour-diagram.png', 'vis-s18-host-pins-alices-safe-detour-diagram-portrait.png', 'a1-portrait-original'],
    ['vis-s28-alice-eric-sit-quietly-beside-car.png', 'vis-s28-alice-eric-sit-quietly-beside-car-portrait.png', 'a1-portrait-original'],
    ['vis-s28-alice-eric-dance-two-steps-at-car.png', 'vis-s28-alice-eric-dance-two-steps-at-car-portrait.png', 'a1-portrait-original'],
    ['vis-s28-eric-offers-alice-dry-socks-at-van.png', 'vis-s28-eric-offers-alice-dry-socks-at-van-portrait.png', 'a1-portrait-original'],
    ['vis-s28-alice-eric-read-parking-sign-together.png', 'vis-s28-alice-eric-read-parking-sign-together-portrait.png', 'a1-portrait-original'],
    ['vis-s28-eric-reveals-folded-backup-map.png', 'vis-s28-eric-reveals-folded-backup-map-portrait.png', 'a1-portrait-original'],
    ['vis-s28-alice-asks-eric-to-lead-return-path.png', 'vis-s28-alice-asks-eric-to-lead-return-path-portrait.png', 'a1-portrait-original'],
    ['vis-s28-alice-leads-marked-trail-at-fork.png', 'vis-s28-alice-leads-marked-trail-at-fork-portrait.png', 'a1-portrait-original'],
    ['vis-s62-alice-shows-group-cookbook-recipe-at-dinner.png', 'vis-s62-alice-shows-group-cookbook-recipe-at-dinner-portrait.png', 'a1-portrait-original'],
    ['vis-s62-alice-enjoys-hot-bun-with-phone-put-away.png', 'vis-s62-alice-enjoys-hot-bun-with-phone-put-away-portrait.png', 'a1-portrait-original'],
    ['vis-s62-alice-receives-friends-new-kettle-photo.png', 'vis-s62-alice-receives-friends-new-kettle-photo-portrait.png', 'a1-portrait-original'],
    ['vis-s62-alice-has-unhurried-breakfast-before-bookstore.png', 'vis-s62-alice-has-unhurried-breakfast-before-bookstore-portrait.png', 'a1-portrait-original'],
    ['vis-s62-alice-adds-line-to-unsent-letter.png', 'vis-s62-alice-adds-line-to-unsent-letter-portrait.png', 'a1-portrait-original'],
    ['vis-s62-alice-reflects-on-choosing-her-own-pace.png', 'vis-s62-alice-reflects-on-choosing-her-own-pace-portrait.png', 'a1-portrait-original'],
    ['vis-s62-alice-sits-alone-at-quiet-pool.png', 'vis-s62-alice-sits-alone-at-quiet-pool-portrait.png', 'a1-portrait-original'],
    ['vis-s62-alice-announces-a-day-of-her-own-to-group.png', 'vis-s62-alice-announces-a-day-of-her-own-to-group-portrait.png', 'a1-portrait-original'],
    ['vis-s53-nick-closes-alices-novel-after-book-exchange.png', 'vis-s53-nick-closes-alices-novel-after-book-exchange-portrait.png', 'a1-portrait-original'],
    ['vis-s53-alice-nick-discuss-future-coffee-without-filming-plans.png', 'vis-s53-alice-nick-discuss-future-coffee-without-filming-plans-portrait.png', 'a1-portrait-original'],
    ['vis-s53-alice-receives-photo-of-empty-memory-card-at-night.png', 'vis-s53-alice-receives-photo-of-empty-memory-card-at-night-portrait.png', 'a1-portrait-original'],
    ['vis-s53-nick-tells-eric-lost-glove-story-at-dinner.png', 'vis-s53-nick-tells-eric-lost-glove-story-at-dinner-portrait.png', 'a1-portrait-original'],
    ['vis-s53-alice-nick-choose-strange-city-postcard.png', 'vis-s53-alice-nick-choose-strange-city-postcard-portrait.png', 'a1-portrait-original'],
    ['vis-s53-alice-reflects-without-new-promises.png', 'vis-s53-alice-reflects-without-new-promises-portrait.png', 'a1-portrait-original'],
    ['vis-s53-nick-shows-confirmation-of-private-footage-deletion.png', 'vis-s53-nick-shows-confirmation-of-private-footage-deletion-portrait.png', 'a1-portrait-original'],
    ['vis-s53-nick-enjoys-warm-cinnamon-bun-without-phone.png', 'vis-s53-nick-enjoys-warm-cinnamon-bun-without-phone-portrait.png', 'a1-portrait-original'],
    ['vis-s38-alice-nick-camera-free-square-bench.png', 'vis-s38-alice-nick-camera-free-square-bench-portrait.png', 'a1-portrait-original'],
    ['vis-s39-damir-invites-alice-to-buy-bread.png', 'vis-s39-damir-invites-alice-to-buy-bread-portrait.png', 'a1-portrait-original'],
    ['vis-s39-alice-damir-musical-postcard-shop.png', 'vis-s39-alice-damir-musical-postcard-shop-portrait.png', 'a1-portrait-original'],
    ['vis-s39-alice-damir-repeat-unfamiliar-refrain.png', 'vis-s39-alice-damir-repeat-unfamiliar-refrain-portrait.png', 'a1-portrait-original'],
    ['vis-s39-alice-invites-damir-to-try-cafe-dish.png', 'vis-s39-alice-invites-damir-to-try-cafe-dish-portrait.png', 'a1-portrait-original'],
    ['vis-s39-damir-offers-separate-day-without-reproach.png', 'vis-s39-damir-offers-separate-day-without-reproach-portrait.png', 'a1-portrait-original'],
    ['vis-s39-damir-gives-plans-in-advance.png', 'vis-s39-damir-gives-plans-in-advance-portrait.png', 'a1-portrait-original'],
    ['vis-s39-alice-sets-alarm-for-morning-meeting.png', 'vis-s39-alice-sets-alarm-for-morning-meeting-portrait.png', 'a1-portrait-original'],
    ['vis-s39-alice-damir-share-everyday-stories.png', 'vis-s39-alice-damir-share-everyday-stories-portrait.png', 'a1-portrait-original'],
    ['vis-s39-damir-respects-no-renewed-romance.png', 'vis-s39-damir-respects-no-renewed-romance-portrait.png', 'a1-portrait-original'],
    ['vis-s39-alice-reflects-without-rewriting-the-past.png', 'vis-s39-alice-reflects-without-rewriting-the-past-portrait.png', 'a1-portrait-original'],
    ['vis-s21-alice-marks-bookstore-on-personal-map.png', 'vis-s21-alice-marks-bookstore-on-personal-map-portrait.png', 'a1-portrait-original'],
    ['vis-s21-alice-texts-friend-without-photo.png', 'vis-s21-alice-texts-friend-without-photo-portrait.png', 'a1-portrait-original'],
    ['vis-s21-alice-reviews-own-edits-with-private-notebook-closed.png', 'vis-s21-alice-reviews-own-edits-with-private-notebook-closed-portrait.png', 'a1-portrait-original'],
    ['vis-s21-alice-reads-marinas-morning-reply.png', 'vis-s21-alice-reads-marinas-morning-reply-portrait.png', 'a1-portrait-original'],
    ['vis-s21-four-friends-own-activities-after-alices-walk.png', 'vis-s21-four-friends-own-activities-after-alices-walk-portrait.png', 'a1-portrait-original'],
    ['vis-s21-alice-crosses-out-soup-receipt-note.png', 'vis-s21-alice-crosses-out-soup-receipt-note-portrait.png', 'a1-portrait-original'],
    ['vis-s21-ragna-labels-towels-as-alice-posts-note.png', 'vis-s21-ragna-labels-towels-as-alice-posts-note-portrait.png', 'a1-portrait-original'],
    ['vis-s57-alice-damir-laugh-about-neighbors-dog.png', 'vis-s57-alice-damir-laugh-about-neighbors-dog-portrait.png', 'a1-portrait-original'],
    ['vis-s57-nick-finds-charger-in-guesthouse-hall.png', 'vis-s57-nick-finds-charger-in-guesthouse-hall-portrait.png', 'a1-portrait-original'],
    ['vis-s57-alice-damir-return-with-no-new-promises.png', 'vis-s57-alice-damir-return-with-no-new-promises-portrait.png', 'a1-portrait-original'],
    ['vis-s57-alice-hugs-damir-and-wants-to-meet-again.png', 'vis-s57-alice-hugs-damir-and-wants-to-meet-again-portrait.png', 'a1-portrait-original'],
    ['vis-s57-alice-initiates-harbor-kiss.png', 'vis-s57-alice-initiates-harbor-kiss-portrait.png', 'a1-portrait-original'],
    ['vis-s57-alice-suggests-breakfast-together.png', 'vis-s57-alice-suggests-breakfast-together-portrait.png', 'a1-portrait-original'],
    ['vis-s57-alice-damir-watch-sunrise-on-stone-step.png', 'vis-s57-alice-damir-watch-sunrise-on-stone-step-portrait.png', 'a1-portrait-original'],
    ['vis-s57-alice-damir-walk-to-harbor-at-dawn.png', 'vis-s57-alice-damir-walk-to-harbor-at-dawn-portrait.png', 'a1-portrait-original'],
    ['vis-s57-alice-damir-stairway-morning-coffee.png', 'vis-s57-alice-damir-stairway-morning-coffee-portrait.png', 'a1-portrait-original'],
    ['vis-s48-eric-asks-about-alices-solo-cafe-hour.png', 'vis-s48-eric-asks-about-alices-solo-cafe-hour-portrait.png', 'a1-portrait-original'],
    ['vis-s48-group-laughs-camera-free-walk-memory.png', 'vis-s48-group-laughs-camera-free-walk-memory-portrait.png', 'a1-portrait-original'],
    ['vis-s48-alice-remembers-nick-film-title.png', 'vis-s48-alice-remembers-nick-film-title-portrait.png', 'a1-portrait-original'],
    ['vis-s48-eric-returns-alices-paper-bookmark.png', 'vis-s48-eric-returns-alices-paper-bookmark-portrait.png', 'a1-portrait-original'],
    ['vis-s48-alice-shows-shum-photo-to-nick-and-damir.png', 'vis-s48-alice-shows-shum-photo-to-nick-and-damir-portrait.png', 'a1-portrait-original'],
    ['vis-s48-alice-invites-friends-to-meet-again.png', 'vis-s48-alice-invites-friends-to-meet-again-portrait.png', 'a1-portrait-original'],
    ['vis-s48-third-candid-group-self-timer-photo.png', 'vis-s48-third-candid-group-self-timer-photo-portrait.png', 'a1-portrait-original'],
    ['vis-s48-final-breakfast-with-icelandic-cookbook.png', 'vis-s48-final-breakfast-with-icelandic-cookbook-portrait.png', 'a1-portrait-original'],
    ['vis-s37-eric-shows-sister-gift-message.png', 'vis-s37-eric-shows-sister-gift-message-portrait.png', 'a1-portrait-original'],
    ['vis-s37-alice-eric-invent-a-silly-game-rule.png', 'vis-s37-alice-eric-invent-a-silly-game-rule-portrait.png', 'a1-portrait-original'],
    ['vis-s37-alice-eric-discuss-shared-day-expectations.png', 'vis-s37-alice-eric-discuss-shared-day-expectations-portrait.png', 'a1-portrait-original'],
    ['vis-s37-eric-asks-when-alice-is-ready.png', 'vis-s37-eric-asks-when-alice-is-ready-portrait.png', 'a1-portrait-original'],
    ['vis-s37-friends-laugh-over-missing-hat.png', 'vis-s37-friends-laugh-over-missing-hat-portrait.png', 'a1-portrait-original'],
    ['vis-s37-nick-asks-for-more-late-breakfast.png', 'vis-s37-nick-asks-for-more-late-breakfast-portrait.png', 'a1-portrait-original'],
    ['vis-s37-alice-eric-early-walk-with-one-thermos.png', 'vis-s37-alice-eric-early-walk-with-one-thermos-portrait.png', 'a1-portrait-original'],
    ['vis-s37-alice-eric-enter-separate-guesthouse-rooms.png', 'vis-s37-alice-eric-enter-separate-guesthouse-rooms-portrait.png', 'a1-portrait-original'],
    ['vis-s37-alice-reflects-after-honest-conversation.png', 'vis-s37-alice-reflects-after-honest-conversation-portrait.png', 'a1-portrait-original'],
    ['vis-s37-eric-explains-weather-log-in-fishing-museum.png', 'vis-s37-eric-explains-weather-log-in-fishing-museum-portrait.png', 'a1-portrait-original'],
    ['vis-s54-nick-shows-bookmark-in-bird-book.png', 'vis-s54-nick-shows-bookmark-in-bird-book-portrait.png', 'a1-portrait-original'],
    ['vis-s54-nick-recalls-camera-free-coffee.png', 'vis-s54-nick-recalls-camera-free-coffee-portrait.png', 'a1-portrait-original'],
    ['vis-s54-group-applauds-at-karaoke-table.png', 'vis-s54-group-applauds-at-karaoke-table-portrait.png', 'a1-portrait-original'],
    ['vis-s54-alice-sings-quietly-for-nick.png', 'vis-s54-alice-sings-quietly-for-nick-portrait.png', 'a1-portrait-original'],
    ['vis-s54-alice-accepts-nick-invitation-camera-free.png', 'vis-s54-alice-accepts-nick-invitation-camera-free-portrait.png', 'a1-portrait-original'],
    ['vis-s54-nick-confesses-on-guesthouse-porch.png', 'vis-s54-nick-confesses-on-guesthouse-porch-portrait.png', 'a1-portrait-original'],
    ['vis-s42-group-laughs-together-at-evening-table.png', 'vis-s42-group-laughs-together-at-evening-table-portrait.png', 'a1-portrait-original'],
    ['vis-s42-alice-leaves-cafe-after-honest-answer.png', 'vis-s42-alice-leaves-cafe-after-honest-answer-portrait.png', 'a1-portrait-original'],
    ['vis-s42-alice-gives-honest-ending-answer.png', 'vis-s42-alice-gives-honest-ending-answer-portrait.png', 'a1-portrait-original'],
    ['vis-s42-alice-declines-to-promise-next-meeting.png', 'vis-s42-alice-declines-to-promise-next-meeting-portrait.png', 'a1-portrait-original'],
    ['vis-s42-alice-tentatively-plans-meeting.png', 'vis-s42-alice-tentatively-plans-meeting-portrait.png', 'a1-portrait-original'],
    ['vis-s42-alice-reflects-before-future-decision.png', 'vis-s42-alice-reflects-before-future-decision-portrait.png', 'a1-portrait-original'],
    ['vis-s42-nick-bakery-phone-put-away.png', 'vis-s42-nick-bakery-phone-put-away-portrait.png', 'a1-portrait-original'],
    ['vis-s59-alice-saves-inga-repaired-boardwalk-photo.png', 'vis-s59-alice-saves-inga-repaired-boardwalk-photo-portrait.png', 'a1-portrait-original'],
    ['vis-s59-group-sings-childhood-tunes.png', 'vis-s59-group-sings-childhood-tunes-portrait.png', 'a1-portrait-original'],
    ['vis-s59-group-debates-road-song-with-keys.png', 'vis-s59-group-debates-road-song-with-keys-portrait.png', 'a1-portrait-original'],
    ['vis-s59-group-sandwiches-and-napkins-in-van.png', 'vis-s59-group-sandwiches-and-napkins-in-van-portrait.png', 'a1-portrait-original'],
    ['vis-s55-horse-postcard-and-sheep-socks-callback.png', 'vis-s55-horse-postcard-and-sheep-socks-callback-portrait.png', 'a1-portrait-original'],
    ['vis-s55-damir-whistles-familiar-melody-at-gates.png', 'vis-s55-damir-whistles-familiar-melody-at-gates-portrait.png', 'a1-portrait-original'],
    ['vis-s55-group-reunites-at-farm-gates.png', 'vis-s55-group-reunites-at-farm-gates-portrait.png', 'a1-portrait-original'],
    ['vis-s55-damir-removes-gloves-and-asks-music.png', 'vis-s55-damir-removes-gloves-and-asks-music-portrait.png', 'a1-portrait-original'],
    ['vis-s55-alice-shows-damir-shum-photo.png', 'vis-s55-alice-shows-damir-shum-photo-portrait.png', 'a1-portrait-original'],
    ['vis-s55-damir-adjusts-shum-saddle.png', 'vis-s55-damir-adjusts-shum-saddle-portrait.png', 'a1-portrait-original'],
    ['vis-s55-alice-damir-water-pause-after-riding.png', 'vis-s55-alice-damir-water-pause-after-riding-portrait.png', 'a1-portrait-original'],
    ['vis-s38-alice-nick-respect-recording-boundary.png', 'vis-s38-alice-nick-respect-recording-boundary-portrait.png', 'a1-portrait-original'],
    ['vis-s38-alice-nick-ordinary-walk-after-choice.png', 'vis-s38-alice-nick-ordinary-walk-after-choice-portrait.png', 'a1-portrait-original'],
    ['vis-s38-alice-nick-exchange-two-used-books.png', 'vis-s38-alice-nick-exchange-two-used-books-portrait.png', 'a1-portrait-original'],
    ['vis-s38-alice-nick-coffee-weather-joke.png', 'vis-s38-alice-nick-coffee-weather-joke-portrait.png', 'a1-portrait-original'],
    ['vis-s38-nick-posts-glove-alice-keeps-receipt.png', 'vis-s38-nick-posts-glove-alice-keeps-receipt-portrait.png', 'a1-portrait-original'],
    ['vis-s38-alice-declines-weekend-promise.png', 'vis-s38-alice-declines-weekend-promise-portrait.png', 'a1-portrait-original'],
    ['vis-s38-alice-invites-nick-ordinary-weekend.png', 'vis-s38-alice-invites-nick-ordinary-weekend-portrait.png', 'a1-portrait-original'],
    ['vis-s38-alice-reflects-on-ordinary-day.png', 'vis-s38-alice-reflects-on-ordinary-day-portrait.png', 'a1-portrait-original'],
    ['vis-s26-damir-lets-alice-enter-first.png', 'vis-s26-damir-lets-alice-enter-first-portrait.png', 'a1-portrait-original'],
    ['vis-s26-damir-holds-door-for-hostess.png', 'vis-s26-damir-holds-door-for-hostess-portrait.png', 'a1-portrait-original'],
    ['vis-s26-alice-returns-house-eric-stays-car.png', 'vis-s26-alice-returns-house-eric-stays-car-portrait.png', 'a1-portrait-original'],
    ['vis-s26-alice-damir-cups-and-separate-rooms.png', 'vis-s26-alice-damir-cups-and-separate-rooms-portrait.png', 'a1-portrait-original'],
    ['vis-s26-alice-reflects-on-own-principle.png', 'vis-s26-alice-reflects-on-own-principle-portrait.png', 'a1-portrait-original'],
    ['vis-s26-alice-nick-honest-sink-answer.png', 'vis-s26-alice-nick-honest-sink-answer-portrait.png', 'a1-portrait-original'],
    ['vis-s26-eric-leaves-first-after-answer.png', 'vis-s26-eric-leaves-first-after-answer-portrait.png', 'a1-portrait-original'],
    ['vis-s26-alice-eric-honest-doorframe-answer.png', 'vis-s26-alice-eric-honest-doorframe-answer-portrait.png', 'a1-portrait-original'],
    ['vis-s26-alice-crosses-out-opening-line.png', 'vis-s26-alice-crosses-out-opening-line-portrait.png', 'a1-portrait-original'],
    ['vis-s09-eric-offers-dry-napkin.png', 'vis-s09-eric-offers-dry-napkin-portrait.png', 'a1-portrait-original'],
    ['vis-s09-alice-phone-away-road-to-vik.png', 'vis-s09-alice-phone-away-road-to-vik-portrait.png', 'a1-portrait-original'],
    ['vis-s09-alice-writes-editor-draft-in-van.png', 'vis-s09-alice-writes-editor-draft-in-van-portrait.png', 'a1-portrait-original'],
    ['vis-s09-alice-records-different-observations.png', 'vis-s09-alice-records-different-observations-portrait.png', 'a1-portrait-original'],
    ['vis-s09-boy-recovers-mitten-and-waves.png', 'vis-s09-boy-recovers-mitten-and-waves-portrait.png', 'a1-portrait-original'],
    ['vis-s09-alice-pauses-midway-on-stairs.png', 'vis-s09-alice-pauses-midway-on-stairs-portrait.png', 'a1-portrait-original'],
    ['vis-s09-mother-ties-child-shoelace.png', 'vis-s09-mother-ties-child-shoelace-portrait.png', 'a1-portrait-original'],
    ['vis-s09-group-approaches-wind-shelter.png', 'vis-s09-group-approaches-wind-shelter-portrait.png', 'a1-portrait-original'],
    ['vis-s09-nick-jokes-about-failed-view.png', 'vis-s09-nick-jokes-about-failed-view-portrait.png', 'a1-portrait-original'],
    ['vis-s09-damir-notices-van-before-tea.png', 'vis-s09-damir-notices-van-before-tea-portrait.png', 'a1-portrait-original'],
    ['vis-s38-nick-offers-two-museum-tickets.png', 'vis-s38-nick-offers-two-museum-tickets-portrait.png', 'a1-portrait-original'],
    ['vis-s65-alice-midnight-stair-descent.png', 'vis-s65-alice-midnight-stair-descent-portrait.png', 'a1-portrait-original'],
    ['vis-s38-nick-addresses-glove-envelope.png', 'vis-s38-nick-addresses-glove-envelope-portrait.png', 'a1-portrait-original'],
    ['vis-s38-alice-nick-museum-family-photo.png', 'vis-s38-alice-nick-museum-family-photo-portrait.png', 'a1-portrait-original'],
    ['vis-s49-eric-invites-alice-before-dance.png', 'vis-s49-eric-invites-alice-before-dance-portrait.png', 'a1-portrait-original'],
    ['vis-s18-alice-takes-second-thermos.png', 'vis-s18-alice-takes-second-thermos-portrait.png', 'a1-portrait-original'],
    ['vis-s18-eric-brings-two-thermoses.png', 'vis-s18-eric-brings-two-thermoses-portrait.png', 'a1-portrait-original'],
    ['vis-s11-nick-front-seat-and-alice-note.png', 'vis-s11-nick-front-seat-and-alice-note-portrait.png', 'a1-portrait-original'],
    ['vis-s11-group-walks-woman-to-bus-stop.png', 'vis-s11-group-walks-woman-to-bus-stop-portrait.png', 'a1-portrait-original'],
    ['vis-s65-alice-revises-private-notebook.png', 'vis-s65-alice-revises-private-notebook-portrait.png', 'a1-portrait-original'],
    ['vis-s65-damir-kind-word-at-doorway.png', 'vis-s65-damir-kind-word-at-doorway-portrait.png', 'a1-portrait-original'],
    ['vis-s61-alice-bun-at-cafe-window.png', 'vis-s61-alice-bun-at-cafe-window-portrait.png', 'a1-portrait-original'],
    ['vis-s61-alice-morning-friend-reply.png', 'vis-s61-alice-morning-friend-reply-portrait.png', 'a1-portrait-original'],
    ['vis-s61-alice-packs-blue-cup-and-sends-paragraph.png', 'vis-s61-alice-packs-blue-cup-and-sends-paragraph-portrait.png', 'a1-portrait-original'],
    ['vis-s61-alice-browses-used-book-shelf.png', 'vis-s61-alice-browses-used-book-shelf-portrait.png', 'a1-portrait-original'],
    ['vis-s61-alice-eats-bun-alone-on-bench.png', 'vis-s61-alice-eats-bun-alone-on-bench-portrait.png', 'a1-portrait-original'],
    ['vis-s61-alice-messages-group-before-solo-walk.png', 'vis-s61-alice-messages-group-before-solo-walk-portrait.png', 'a1-portrait-original'],
    ['vis-s61-alice-pauses-at-guesthouse-choice.png', 'vis-s61-alice-pauses-at-guesthouse-choice-portrait.png', 'a1-portrait-original'],
    ['vis-s61-alice-recovers-windblown-edit-page.png', 'vis-s61-alice-recovers-windblown-edit-page-portrait.png', 'a1-portrait-original'],
    ['vis-s61-eric-passes-bread-damir-clears-table.png', 'vis-s61-eric-passes-bread-damir-clears-table-portrait.png', 'a1-portrait-original'],
    ['vis-s61-alice-rejoins-group-with-cup-parcel.png', 'vis-s61-alice-rejoins-group-with-cup-parcel-portrait.png', 'a1-portrait-original'],
    ['vis-s15-shared-file-nick-trims-alice-receipt.png', 'vis-s15-shared-file-nick-trims-alice-receipt-portrait.png', 'a1-portrait-original'],
    ['vis-s15-privacy-alice-carries-case-nick-notebook.png', 'vis-s15-privacy-alice-carries-case-nick-notebook-portrait.png', 'a1-portrait-original'],
    ['vis-s15-observed-alice-shows-notebook-line.png', 'vis-s15-observed-alice-shows-notebook-line-portrait.png', 'a1-portrait-original'],
    ['vis-s15-evening-alice-eric-walk-to-lamp.png', 'vis-s15-evening-alice-eric-walk-to-lamp-portrait.png', 'a1-portrait-original'],
    ['vis-s15-evening-alice-eric-bird-field-guide.png', 'vis-s15-evening-alice-eric-bird-field-guide-portrait.png', 'a1-portrait-original'],
    ['vis-s15-alice-closes-private-draft-in-van.png', 'vis-s15-alice-closes-private-draft-in-van-portrait.png', 'a1-portrait-original'],
    ['vis-s15-van-nick-asks-eric-audio-consent.png', 'vis-s15-van-nick-asks-eric-audio-consent-portrait.png', 'a1-portrait-original'],
    ['vis-s15-damir-alice-share-bun-halves-at-van.png', 'vis-s15-damir-alice-share-bun-halves-at-van-portrait.png', 'a1-portrait-original'],
    ['vis-s15-nick-chooses-battery-camera-on-rail.png', 'vis-s15-nick-chooses-battery-camera-on-rail-portrait.png', 'a1-portrait-original'],
    ['vis-s15-nick-wants-to-walk-before-recording.png', 'vis-s15-nick-wants-to-walk-before-recording-portrait.png', 'a1-portrait-original'],
    ['vis-s14-alice-initiates-unplanned-evening-walk.png', 'vis-s14-alice-initiates-unplanned-evening-walk-portrait.png', 'a1-portrait-original'],
    ['vis-s14-alice-shows-eric-bird-tracks-photo.png', 'vis-s14-alice-shows-eric-bird-tracks-photo-portrait.png', 'a1-portrait-original'],
    ['vis-s14-short-route-listen-to-stream-not-record.png', 'vis-s14-short-route-listen-to-stream-not-record-portrait.png', 'a1-portrait-original'],
    ['vis-s14-van-damir-front-nick-headphones-alice-notebook.png', 'vis-s14-van-damir-front-nick-headphones-alice-notebook-portrait.png', 'a1-portrait-original'],
    ['vis-s14-group-water-check-at-van.png', 'vis-s14-group-water-check-at-van-portrait.png', 'a1-portrait-original'],
    ['vis-s14-nick-shows-sound-notes-at-van.png', 'vis-s14-nick-shows-sound-notes-at-van-portrait.png', 'a1-portrait-original'],
    ['vis-s14-skaftafell-sunlight-overlook-chosen-pace.png', 'vis-s14-skaftafell-sunlight-overlook-chosen-pace-portrait.png', 'a1-portrait-original'],
    ['vis-s14-group-agrees-return-time-at-bench.png', 'vis-s14-group-agrees-return-time-at-bench-portrait.png', 'a1-portrait-original'],
    ['vis-s14-alice-helps-eric-wet-glove-sleeve.png', 'vis-s14-alice-helps-eric-wet-glove-sleeve-portrait.png', 'a1-portrait-original'],
    ['vis-s14-eric-wet-glove-humor-before-contact.png', 'vis-s14-eric-wet-glove-humor-before-contact-portrait.png', 'a1-portrait-original'],
    ['vis-s13-damir-holds-notebook-page-at-alice-request.png', 'vis-s13-damir-holds-notebook-page-at-alice-request-portrait.png', 'a1-portrait-original'],
    ['vis-s13-nick-waves-to-child-camera-capped.png', 'vis-s13-nick-waves-to-child-camera-capped-portrait.png', 'a1-portrait-original'],
    ['vis-s13-eric-alice-closes-private-notebook.png', 'vis-s13-eric-alice-closes-private-notebook-portrait.png', 'a1-portrait-original'],
    ['vis-s13-return-damir-offers-chocolate.png', 'vis-s13-return-damir-offers-chocolate-portrait.png', 'a1-portrait-original'],
    ['vis-s13-return-alice-damir-nick-grocery-sorting.png', 'vis-s13-return-alice-damir-nick-grocery-sorting-portrait.png', 'a1-portrait-original'],
    ['vis-s13-skaftafell-eric-checks-return-sign.png', 'vis-s13-skaftafell-eric-checks-return-sign-portrait.png', 'a1-portrait-original'],
    ['vis-s13-skaftafell-alice-unsent-draft.png', 'vis-s13-skaftafell-alice-unsent-draft-portrait.png', 'a1-portrait-original'],
    ['vis-s13-skaftafell-alice-nick-gravel-sound.png', 'vis-s13-skaftafell-alice-nick-gravel-sound-portrait.png', 'a1-portrait-original'],
    ['vis-s13-skaftafell-water-and-sound-coordination.png', 'vis-s13-skaftafell-water-and-sound-coordination-portrait.png', 'a1-portrait-original'],
    ['vis-s13-vik-nick-packs-camera-before-trail.png', 'vis-s13-vik-nick-packs-camera-before-trail-portrait.png', 'a1-portrait-original'],
    ['vis-s13-vik-group-road-sandwich-breakfast.png', 'vis-s13-vik-group-road-sandwich-breakfast-portrait.png', 'a1-portrait-original'],
    ['vis-s10-alice-eric-road-song-unsalted-nuts.png', 'vis-s10-alice-eric-road-song-unsalted-nuts-portrait.png', 'a1-portrait-original'],
    ['vis-s10-eric-returns-erased-waterfall-postcard.png', 'vis-s10-eric-returns-erased-waterfall-postcard-portrait.png', 'a1-portrait-original'],
    ['vis-s10-alice-eric-waterfall-proof-postcard.png', 'vis-s10-alice-eric-waterfall-proof-postcard-portrait.png', 'a1-portrait-original'],
    ['vis-s30-alice-damir-exchange-horse-postcard-sheep-socks.png', 'vis-s30-alice-damir-exchange-horse-postcard-sheep-socks-portrait.png', 'a1-portrait-original'],
    ['vis-s30-alice-damir-share-earbuds-new-song.png', 'vis-s30-alice-damir-share-earbuds-new-song-portrait.png', 'a1-portrait-original'],
    ['vis-s30-damir-corrects-chocolate-filling.png', 'vis-s30-damir-corrects-chocolate-filling-portrait.png', 'a1-portrait-original'],
    ['vis-s30-alice-damir-leave-cafe-no-new-agreement.png', 'vis-s30-alice-damir-leave-cafe-no-new-agreement-portrait.png', 'a1-portrait-original'],
    ['vis-s30-alice-damir-lunch-no-premature-promise.png', 'vis-s30-alice-damir-lunch-no-premature-promise-portrait.png', 'a1-portrait-original'],
    ['vis-s30-alice-damir-clinic-interview-letter.png', 'vis-s30-alice-damir-clinic-interview-letter-portrait.png', 'a1-portrait-original'],
    ['vis-s19-alice-nick-sincere-tea-across-table.png', 'vis-s19-alice-nick-sincere-tea-across-table-portrait.png', 'a1-portrait-original'],
    ['vis-s19-alice-keeps-impossible-film-title-note.png', 'vis-s19-alice-keeps-impossible-film-title-note-portrait.png', 'a1-portrait-original'],
    ['vis-s19-nick-asks-to-enter-kitchen.png', 'vis-s19-nick-asks-to-enter-kitchen-portrait.png', 'a1-portrait-original'],
    ['vis-s19-nick-packs-camera-before-bakery.png', 'vis-s19-nick-packs-camera-before-bakery-portrait.png', 'a1-portrait-original'],
    ['vis-s19-alice-nick-choose-cafe-by-bread.png', 'vis-s19-alice-nick-choose-cafe-by-bread-portrait.png', 'a1-portrait-original'],
    ['vis-s19-group-breakfast-ordinary-conversation.png', 'vis-s19-group-breakfast-ordinary-conversation-portrait.png', 'a1-portrait-original'],
    ['vis-s19-nick-offers-bread-not-recording.png', 'vis-s19-nick-offers-bread-not-recording-portrait.png', 'a1-portrait-original'],
    ['vis-s19-alice-nick-joke-unrecorded-film-title.png', 'vis-s19-alice-nick-joke-unrecorded-film-title-portrait.png', 'a1-portrait-original'],
    ['vis-s19-alice-shows-private-photo-in-own-hands.png', 'vis-s19-alice-shows-private-photo-in-own-hands-portrait.png', 'a1-portrait-original'],
    ['vis-s19-nick-offers-tea-laptop-closed.png', 'vis-s19-nick-offers-tea-laptop-closed-portrait.png', 'a1-portrait-original'],
    ['vis-s19-nick-saves-empty-trail-edit.png', 'vis-s19-nick-saves-empty-trail-edit-portrait.png', 'a1-portrait-original'],
    ['vis-s19-alice-nick-leave-pool-reflections.png', 'vis-s19-alice-nick-leave-pool-reflections-portrait.png', 'a1-portrait-original'],
    ['vis-s19-nick-stops-at-corner-alice-walks-alone.png', 'vis-s19-nick-stops-at-corner-alice-walks-alone-portrait.png', 'a1-portrait-original'],
    ['vis-s19-alice-nick-guesthouse-threshold.png', 'vis-s19-alice-nick-guesthouse-threshold-portrait.png', 'a1-portrait-original'],
    ['vis-s19-alice-finds-locker-wristband.png', 'vis-s19-alice-finds-locker-wristband-portrait.png', 'a1-portrait-original'],
    ['vis-s19-alice-nick-water-no-photo.png', 'vis-s19-alice-nick-water-no-photo-portrait.png', 'a1-portrait-original'],
    ['vis-s19-alice-private-reflections-photo.png', 'vis-s19-alice-private-reflections-photo-portrait.png', 'a1-portrait-original'],
    ['vis-s19-nick-offers-dance-before-contact.png', 'vis-s19-nick-offers-dance-before-contact-portrait.png', 'a1-portrait-original'],
    ['vis-s66-damir-alice-two-clean-mugs.png', 'vis-s66-damir-alice-two-clean-mugs-portrait.png', 'a1-portrait-original'],
    ['vis-s66-damir-shows-three-friends-photo.png', 'vis-s66-damir-shows-three-friends-photo-portrait.png', 'a1-portrait-original'],
    ['vis-s66-alice-quiet-terrace-alone.png', 'vis-s66-alice-quiet-terrace-alone-portrait.png', 'a1-portrait-original'],
    ['vis-s66-alice-joins-doorway-planning.png', 'vis-s66-alice-joins-doorway-planning-portrait.png', 'a1-portrait-original'],
    ['vis-s66-alice-clips-hat-scarf-note.png', 'vis-s66-alice-clips-hat-scarf-note-portrait.png', 'a1-portrait-original'],
    ['vis-s66-folded-note-under-door.png', 'vis-s66-folded-note-under-door-portrait.png', 'a1-portrait-original'],
    ['vis-s66-alice-saves-ace-notebook.png', 'vis-s66-alice-saves-ace-notebook-portrait.png', 'a1-portrait-original'],
    ['vis-s66-alice-sugar-nick-yellow-hat.png', 'vis-s66-alice-sugar-nick-yellow-hat-portrait.png', 'a1-portrait-original'],
    ['vis-s66-alice-terrace-eric-phone-call.png', 'vis-s66-alice-terrace-eric-phone-call-portrait.png', 'a1-portrait-original'],
    ['vis-s66-alice-writes-marina-first-lines.png', 'vis-s66-alice-writes-marina-first-lines-portrait.png', 'a1-portrait-original'],
    ['vis-s66-eric-offers-two-wipes.png', 'vis-s66-eric-offers-two-wipes-portrait.png', 'a1-portrait-original'],
    ['vis-s66-damir-returns-scarf.png', 'vis-s66-damir-returns-scarf-portrait.png', 'a1-portrait-original'],
    ['vis-s07-nick-makes-space-at-stove.png', 'vis-s07-nick-makes-space-at-stove-portrait.png', 'a1-portrait-original'],
    ['vis-s07-nick-announces-pasta.png', 'vis-s07-nick-announces-pasta-portrait.png', 'a1-portrait-original'],
    ['vis-s07-eric-nick-kitchen-callback.png', 'vis-s07-eric-nick-kitchen-callback-portrait.png', 'a1-portrait-original'],
    ['vis-s07-nick-asks-before-camera.png', 'vis-s07-nick-asks-before-camera-portrait.png', 'a1-portrait-original'],
    ['vis-s07-alice-eric-group-photo-review.png', 'vis-s07-alice-eric-group-photo-review-portrait.png', 'a1-portrait-original'],
    ['vis-s07-nick-cropped-video-consent.png', 'vis-s07-nick-cropped-video-consent-portrait.png', 'a1-portrait-original'],
    ['vis-s07-alice-keeps-private-notebook.png', 'vis-s07-alice-keeps-private-notebook-portrait.png', 'a1-portrait-original'],
    ['vis-s07-private-photo-exchange-nick.png', 'vis-s07-private-photo-exchange-nick-portrait.png', 'a1-portrait-original'],
    ['vis-s07-group-self-timer-photo.png', 'vis-s07-group-self-timer-photo-portrait.png', 'a1-portrait-original'],
    ['vis-s07-alice-own-photo-choice.png', 'vis-s07-alice-own-photo-choice-portrait.png', 'a1-portrait-original'],
    ['vis-s07-yellow-hat-signal-equipment.png', 'vis-s07-yellow-hat-signal-equipment-portrait.png', 'a1-portrait-original'],
    ['vis-s07-nick-yellow-hat-on-hook.png', 'vis-s07-nick-yellow-hat-on-hook-portrait.png', 'a1-portrait-original'],
    ['vis-s07-nick-wet-sleeve-footage.png', 'vis-s07-nick-wet-sleeve-footage-portrait.png', 'a1-portrait-original'],
    ['vis-s03-alice-damir-silent-green-crossing.png', 'vis-s03-alice-damir-silent-green-crossing-portrait.png', 'a1-portrait-original'],
    ['vis-s03-alice-damir-walk-to-pharmacy.png', 'vis-s03-alice-damir-walk-to-pharmacy-portrait.png', 'a1-portrait-original'],
    ['vis-s03-group-dinner-ordinary-greeting.png', 'vis-s03-group-dinner-ordinary-greeting-portrait.png', 'a1-portrait-original'],
    ['vis-s03-alice-private-message-entry.png', 'vis-s03-alice-private-message-entry-portrait.png', 'a1-portrait-original'],
    ['vis-s20-alice-damir-breakfast-chat.png', 'vis-s20-alice-damir-breakfast-chat-portrait.png', 'a1-portrait-original'],
    ['vis-s20-damir-corrected-shopping-list.png', 'vis-s20-damir-corrected-shopping-list-portrait.png', 'a1-portrait-original'],
    ['vis-s20-alice-independent-bag-lift.png', 'vis-s20-alice-independent-bag-lift-portrait.png', 'a1-portrait-original'],
    ['vis-s20-damir-alice-bag-space.png', 'vis-s20-damir-alice-bag-space-portrait.png', 'a1-portrait-original'],
    ['vis-s20-damir-apartment-wall-phone.png', 'vis-s20-damir-apartment-wall-phone-portrait.png', 'a1-portrait-original'],
    ['vis-s20-damir-fish-postcard.png', 'vis-s20-damir-fish-postcard-portrait.png', 'a1-portrait-original'],
    ['vis-s20-damir-alice-grain-choice.png', 'vis-s20-damir-alice-grain-choice-portrait.png', 'a1-portrait-original'],
    ['vis-s26-alice-group-decision.png', 'vis-s26-alice-group-decision-portrait.png', 'a1-portrait-original'],
    ['vis-s05-bakery-exit-to-van.png', 'vis-s05-bakery-exit-to-van-portrait.png', 'a1-portrait-original'],
    ['vis-s05-bakery-bread-order-counter.png', 'vis-s05-bakery-bread-order-counter-portrait.png', 'a1-portrait-original'],
    ['vis-s05-bakery-camera-on-floor.png', 'vis-s05-bakery-camera-on-floor-portrait.png', 'a1-portrait-original'],
    ['vis-s05-bakery-camera-on-chair.png', 'vis-s05-bakery-camera-on-chair-portrait.png', 'a1-portrait-original'],
    ['vis-s04-alice-guesthouse-empty-draft.png', 'vis-s04-alice-guesthouse-empty-draft-portrait.png', 'a1-portrait-original'],
    ['vis-s04-guesthouse-doorway-arrival.png', 'vis-s04-guesthouse-doorway-arrival-portrait.png', 'a1-portrait-original'],
    ['vis-s04-guesthouse-luggage-unload.png', 'vis-s04-guesthouse-luggage-unload-portrait.png', 'a1-portrait-original'],
    ['vis-s04-guesthouse-parking-wait.png', 'vis-s04-guesthouse-parking-wait-portrait.png', 'a1-portrait-original'],
    ['vis-s04-eric-alice-windy-car-door.png', 'vis-s04-eric-alice-windy-car-door-portrait.png', 'a1-portrait-original'],
    ['vis-s03-damir-alice-separate-walk.png', 'vis-s03-damir-alice-separate-walk-portrait.png', 'a1-portrait-original'],
    ['vis-s03-damir-pharmacy-receipt.png', 'vis-s03-damir-pharmacy-receipt-portrait.png', 'a1-portrait-original'],
    ['vis-s03-damir-pharmacy-purchases.png', 'vis-s03-damir-pharmacy-purchases-portrait.png', 'a1-portrait-original'],
    ['vis-s55-shum-first-step-corrected.png', 'vis-s55-shum-first-step-corrected-portrait.png', 'a1-portrait-original'],
    ['vis-s16-guesthouse-daylight-arrival.png', 'vis-s16-guesthouse-daylight-arrival-portrait.png', 'a1-portrait-original'],
    ['vis-s16-damir-guesthouse-tea-return.png', 'vis-s16-damir-guesthouse-tea-return-portrait.png', 'a1-portrait-original'],
    ['vis-s16-damir-guesthouse-whale-tea.png', 'vis-s16-damir-guesthouse-whale-tea-portrait.png', 'a1-portrait-original'],
    ['vis-s16-damir-guesthouse-respectful-space.png', 'vis-s16-damir-guesthouse-respectful-space-portrait.png', 'a1-portrait-original'],
    ['vis-s16-damir-guesthouse-quiet-request.png', 'vis-s16-damir-guesthouse-quiet-request-portrait.png', 'a1-portrait-original'],
    ['vis-s58-seydisfjordur-evening-conversation.png', 'vis-s58-seydisfjordur-evening-conversation-portrait.png', 'a1-portrait-original'],
    ['vis-s58-group-checkout-community-note.png', 'vis-s58-group-checkout-community-note-portrait.png', 'a1-portrait-original'],
    ['vis-s58-alice-salt-noticeboard.png', 'vis-s58-alice-salt-noticeboard-portrait.png', 'a1-portrait-original'],
    ['vis-s58-nick-parsley-in-basket.png', 'vis-s58-nick-parsley-in-basket-portrait.png', 'a1-portrait-original'],
    ['vis-s58-nick-parsley-beard.png', 'vis-s58-nick-parsley-beard-portrait.png', 'a1-portrait-original'],
    ['vis-s58-nick-choosing-herbs.png', 'vis-s58-nick-choosing-herbs-portrait.png', 'a1-portrait-original'],
    ['vis-s58-eric-bread-memory.png', 'vis-s58-eric-bread-memory-portrait.png', 'a1-portrait-original'],
    ['vis-s58-eric-asks-about-bread.png', 'vis-s58-eric-asks-about-bread-portrait.png', 'a1-portrait-original'],
    ['vis-s58-damir-crooked-potato.png', 'vis-s58-damir-crooked-potato-portrait.png', 'a1-portrait-original'],
    ['vis-s58-damir-sorting-potatoes.png', 'vis-s58-damir-sorting-potatoes-portrait.png', 'a1-portrait-original'],
    ['vis-s58-seydisfjordur-group-grocery-shopping.png', 'vis-s58-seydisfjordur-group-grocery-shopping-portrait.png', 'a1-portrait-original'],
    ['vis-s58-seydisfjordur-group-grocery-walk.png', 'vis-s58-seydisfjordur-group-grocery-walk-portrait.png', 'a1-portrait-original'],
    ['vis-s61-hofn-alice-ceramic-cup.png', 'vis-s61-hofn-alice-ceramic-cup-portrait.png', 'a1-portrait-original'],
    ['vis-s61-hofn-ragna-cafe-counter.png', 'vis-s61-hofn-ragna-cafe-counter-portrait.png', 'a1-portrait-original'],
    ['vis-s61-hofn-ragna-cafe-conversation.png', 'vis-s61-hofn-ragna-cafe-conversation-portrait.png', 'a1-portrait-original'],
    ['vis-s61-hofn-marina-phone-call.png', 'vis-s61-hofn-marina-phone-call-portrait.png', 'a1-portrait-original'],
    ['vis-s14-skaftafell-chosen-walking-pace.png', 'vis-s14-skaftafell-chosen-walking-pace-portrait.png', 'a1-portrait-original'],
    ['vis-s66-terrace-alice-accepted-tea.png', 'vis-s66-terrace-alice-accepted-tea-portrait.png', 'a1-portrait-original'],
    ['vis-s66-hveragerdi-alice-first-paragraph.png', 'vis-s66-hveragerdi-alice-first-paragraph-portrait.png', 'a1-portrait-original'],
    ['vis-s13-skaftafell-damir-paper-map.png', 'vis-s13-skaftafell-damir-paper-map-portrait.png', 'a1-portrait-original'],
    ['vis-s13-skaftafell-trail-coordination.png', 'vis-s13-skaftafell-trail-coordination-portrait.png', 'a1-portrait-original'],
    ['vis-s13-skaftafell-notebook-remembered-voices.png', 'vis-s13-skaftafell-notebook-remembered-voices-portrait.png', 'a1-portrait-original'],
    ['vis-s19-hofn-nick-playful-street-dance.png', 'vis-s19-hofn-nick-playful-street-dance-portrait.png', 'a1-portrait-original'],
    ['vis-s19-hofn-nick-consensual-hug.png', 'vis-s19-hofn-nick-consensual-hug-portrait.png', 'a1-portrait-original'],
    ['vis-s19-hofn-nick-consensual-kiss.png', 'vis-s19-hofn-nick-consensual-kiss-portrait.png', 'a1-portrait-original'],
    ['vis-s19-hofn-street-neutral-conversation.png', 'vis-s19-hofn-street-neutral-conversation-portrait.png', 'a1-portrait-original'],
    ['vis-s08-roadside-group-recording-review.png', 'vis-s08-roadside-group-recording-review-portrait.png', 'a1-portrait-original'],
    ['vis-s08-roadside-nick-spinning-top.png', 'vis-s08-roadside-nick-spinning-top-portrait.png', 'a1-portrait-original'],
    ['vis-s08-roadside-nick-tripod-interview.png', 'vis-s08-roadside-nick-tripod-interview-portrait.png', 'a1-portrait-original'],
    ['vis-s08-corridor-interview-invitation.png', 'vis-s08-corridor-interview-invitation-portrait.png', 'a1-portrait-original'],
    ['vis-s08-guesthouse-staircase-conversation.png', 'vis-s08-guesthouse-staircase-conversation-portrait.png', 'a1-portrait-original'],
    ['vis-s12-vik-street-draft-conversation.png', 'vis-s12-vik-street-draft-conversation-portrait.png', 'a1-portrait-original'],
    ['vis-s12-vik-stationery-notebook.png', 'vis-s12-vik-stationery-notebook-portrait.png', 'a1-portrait-original'],
    ['vis-s12-vik-guesthouse-towel-game.png', 'vis-s12-vik-guesthouse-towel-game-portrait.png', 'a1-portrait-original'],
    ['vis-s09-skogafoss-found-mitten.png', 'vis-s09-skogafoss-found-mitten-portrait.png', 'a1-portrait-original'],
    ['vis-s09-skogafoss-damir-tea.png', 'vis-s09-skogafoss-damir-tea-portrait.png', 'a1-portrait-original'],
    ['vis-s09-skogafoss-nick-missed-frame.png', 'vis-s09-skogafoss-nick-missed-frame-portrait.png', 'a1-portrait-original'],
    ['vis-s09-skogafoss-eric-remembered-road.png', 'vis-s09-skogafoss-eric-remembered-road-portrait.png', 'a1-portrait-original'],
    ['vis-s09-skogafoss-shelter-conversation.png', 'vis-s09-skogafoss-shelter-conversation-portrait.png', 'a1-portrait-original'],
    ['vis-s09-van-morning-conversation.png', 'vis-s09-van-morning-conversation-portrait.png', 'a1-portrait-original'],
    ['vis-s26-damir-entrance-conversation.png', 'vis-s26-damir-entrance-conversation-portrait.png', 'a1-portrait-original'],
    ['vis-s26-nick-steps-conversation.png', 'vis-s26-nick-steps-conversation-portrait.png', 'a1-portrait-original'],
    ['vis-s26-eric-car-conversation.png', 'vis-s26-eric-car-conversation-portrait.png', 'a1-portrait-original'],
    ['vis-s65-corridor-improvised-dinner.png', 'vis-s65-corridor-improvised-dinner-portrait.png', 'a1-portrait-original'],
    ['vis-s65-first-grocery-shop.png', 'vis-s65-first-grocery-shop-portrait.png', 'a1-portrait-original'],
    ['vis-s65-guesthouse-locked-kitchen.png', 'vis-s65-guesthouse-locked-kitchen-portrait.png', 'a1-portrait-original'],
    ['vis-s03-damir-city-crossing.png', 'vis-s03-damir-city-crossing-portrait.png', 'a1-portrait-original'],
    ['vis-s19-pool-lobby-reflections.png', 'vis-s19-pool-lobby-reflections-portrait.png', 'a1-portrait-original'],
    ['vis-s13-trail-team-discussion.png', 'vis-s13-trail-team-discussion-portrait.png', 'a1-portrait-original'],
    ['vis-s08-roadside-object-interviews.png', 'vis-s08-roadside-object-interviews-portrait.png', 'a1-portrait-original'],
    ['vis-s66-nick-terrace-tea-offer.png', 'vis-s66-nick-terrace-tea-offer-portrait.png', 'a1-portrait-original'],
    ['vis-s06-eric-alice-before-touch.png', 'vis-s06-eric-alice-before-touch-portrait.png', 'a1-portrait-original'],
    ['vis-s04-guesthouse-group-playback.png', 'vis-s04-guesthouse-group-playback-portrait.png', 'a1-portrait-original'],
    ['vis-s65-midnight-eric-alice.png', 'vis-s65-midnight-eric-alice-portrait.png', 'a1-portrait-original'],
    ['vis-s05-bakery-order-wait.png', 'vis-s05-bakery-order-wait-portrait.png', 'a1-portrait-original'],
    ['vis-s08-corridor-nick-missing-boot.png', 'vis-s08-corridor-nick-missing-boot-portrait.png', 'a1-portrait-original'],
    ['vis-s06-trailhead-thermos.png', 'vis-s06-trailhead-thermos-portrait.png', 'a1-portrait-original'],
    ['vis-s53-akureyri-pool-tea.png', 'vis-s53-akureyri-pool-tea-portrait.png', 'a1-portrait-original'],
    ['vis-s33-nick-hotel-confrontation.png', 'vis-s33-nick-hotel-confrontation-portrait.png', 'a1-portrait-original'],
    ['vis-s03-damir-waterfront-talk.png', 'vis-s03-damir-waterfront-talk-portrait.png', 'a1-portrait-original'],
    ['vis-s66-greenhouse-team.png', 'vis-s66-greenhouse-team-portrait.png', 'a1-portrait-original'],
    ['vis-s19-hofn-pool-camera-free.png', 'vis-s19-hofn-pool-camera-free-portrait.png', 'a1-portrait-original'],
    ['vis-s66-terrace-eric-talk.png', 'vis-s66-terrace-eric-talk-portrait.png', 'a1-portrait-original'],
    ['vis-s15-lagoon-nick-talk.png', 'vis-s15-lagoon-nick-talk-portrait.png', 'a1-portrait-original'],
    ['vis-s05-bakery-pastries.png', 'vis-s05-bakery-pastries-portrait.png', 'a1-portrait-original'],
    ['vis-s03-damir.png', 'vis-s03-damir-portrait-v2.png', 'a2-s03'],
    ['vis-s07-kitchen-pasta.png', 'vis-s07-kitchen-pasta-portrait.png', 'a1-s07'],
    ['vis-s07-kitchen-cards.png', 'vis-s07-kitchen-cards-portrait.png', 'a1-s07'],
    ['vis-s26-eric-choice.png', 'vis-s26-eric-choice-portrait.png', 'a2-s26'],
    ['vis-s26-nick-choice.png', 'vis-s26-nick-choice-portrait.png', 'a2-s26'],
    ['vis-s26-damir-choice.png', 'vis-s26-alice-choice-portrait.png', 'a2-s26'],
    ['vis-s26-alice-choice.png', 'vis-s26-damir-choice-portrait.png', 'a2-s26'],
    ['vis-s38-alice-nick-ordinary-day.png', 'vis-s38-alice-nick-ordinary-day-portrait-v2.png', 'a2-group'],
    ['vis-s39-alice-damir-cafe.png', 'vis-s39-alice-damir-cafe-portrait-v2.png', 'a2-s39'],
    ['vis-s39-alice-damir-cafe-walk.png', 'vis-s39-alice-damir-cafe-walk-portrait.png', 'a2-s39'],
  ];
  for (const [desktop, portrait, composition] of cases) {
    assert.equal(originalCgSource(desktop, 390), portrait, `${desktop}: portrait mapping`);
    assert.equal(originalCgSource(desktop, 1440), desktop, `${desktop}: desktop mapping`);
    assert.equal(originalCgMobileMode(desktop, 390), 'portrait', `${desktop}: mobile mode`);
    assert.equal(originalCgMobileMode(desktop, 1440), 'desktop', `${desktop}: desktop mode`);
    assert.equal(originalCgComposition(portrait), composition, `${portrait}: composition alias`);
  }
});

test('S26 Alice and Damir portrait associations follow the actual depicted scene, not swapped source filenames', () => {
  const cases = [
    ['s26-alice-choice', 'vis-s26-damir-choice-portrait.png', '11c5da7c3fc3cb7568bd15751d6902b6f8c47e9d4b3edb452d696b4ff5d35b43', '15d52d86baf261a4ca5b9f27b5e2b7bde71d18c4'],
    ['s26-damir-choice', 'vis-s26-alice-choice-portrait.png', '0e7ffbace60602f06b039c9732ab5e7858717a58220387fe87822ec383e06281', '45e3fa865fffc8a0f2602df03248eea84b30f45f'],
  ];
  for (const [id, portrait, hash, blob] of cases) {
    const desktop = `vis-${id}.png`;
    const entry = active.get(id);
    assert.equal(entry.desktopPath, `assets/${desktop}`);
    assert.equal(entry.portraitPath, `assets/${portrait}`);
    assert.equal(entry.sourceBlobSha, blob);
    assert.equal(entry.sha256, hash);
    assert.equal(sha256(readFileSync(join(studio, entry.portraitPath))), hash);
    assert.equal(originalCgSource(desktop, 390), portrait);
    assert.equal(originalCgSource(desktop, 1440), desktop);
    assert.equal(originalCgDesktopMediaForSource('', portrait), desktop);
  }
});

test('reused image elements cannot retain stale desktop media after a scene change', () => {
  assert.equal(
    originalCgDesktopMediaForSource('vis-s03-damir.png', 'vis-s39-alice-damir-cafe.png'),
    'vis-s39-alice-damir-cafe.png',
  );
  assert.equal(
    originalCgDesktopMediaForSource('vis-s03-damir.png', 'vis-s39-alice-damir-cafe-portrait-v2.png'),
    'vis-s39-alice-damir-cafe.png',
  );
  assert.equal(
    originalCgDesktopMediaForSource('vis-s39-alice-damir-cafe.png', 'vis-s39-alice-damir-cafe-portrait-v2.png'),
    'vis-s39-alice-damir-cafe.png',
  );
});

test('mobile admission fails closed for missing or tampered portrait PNGs', () => {
  const fixtureRoot = mkdtempSync(join(tmpdir(), 'm4-mobile-assets-'));
  const projectRoot = join(fixtureRoot, 'game-studio');
  const assetsRoot = join(projectRoot, 'assets');
  const docsRoot = join(fixtureRoot, 'docs', 'migration');
  mkdirSync(assetsRoot, { recursive: true });
  mkdirSync(docsRoot, { recursive: true });
  const sourceEntry = mobile.entries[0];
  const entry = structuredClone(sourceEntry);
  entry.id = 'fixture-portrait';
  entry.desktopMediaId = 'fixture-cg';
  entry.desktopPath = 'assets/vis-fixture.png';
  entry.portraitPath = 'assets/vis-fixture-portrait.png';
  const sourceFile = join(studio, sourceEntry.portraitPath);
  copyFileSync(sourceFile, join(projectRoot, entry.portraitPath));
  const fixtureManifest = {
    schemaVersion: 1,
    sourceCommit: mobile.sourceCommit,
    project: 'game-studio',
    mobileBreakpoint: 680,
    entries: [entry],
  };
  writeFileSync(join(docsRoot, 'm4-mobile-assets.json'), `${JSON.stringify(fixtureManifest)}\n`);
  const presentation = { media: { 'fixture-cg': { src: entry.desktopPath } } };
  try {
    assert.deepEqual(validateMobileAssets({ projectRoot, presentation }).ids, ['fixture-portrait']);
    rmSync(join(projectRoot, entry.portraitPath));
    assert.throws(() => validateMobileAssets({ projectRoot, presentation }), /missing regular file/);
    copyFileSync(sourceFile, join(projectRoot, entry.portraitPath));
    const tampered = { ...fixtureManifest, entries: [{ ...entry, sha256: '0'.repeat(64), licenseEvidence: { ...entry.licenseEvidence, sha256: '0'.repeat(64) } }] };
    writeFileSync(join(docsRoot, 'm4-mobile-assets.json'), `${JSON.stringify(tampered)}\n`);
    assert.throws(() => validateMobileAssets({ projectRoot, presentation }), /SHA-256 mismatch/);
    const overlong = { ...fixtureManifest, entries: [{ ...entry, id: 'm'.repeat(65) }] };
    writeFileSync(join(docsRoot, 'm4-mobile-assets.json'), `${JSON.stringify(overlong)}\n`);
    assert.throws(() => validateMobileAssets({ projectRoot, presentation }), /unsafe Studio proof ID/);
  } finally {
    rmSync(fixtureRoot, { recursive: true, force: true });
  }
});

// Reviewed canonical original PNGs, not synthesized crops.
const newlyRestored = [
  {
    "id": "s06-hveragerdi-eric-alice",
    "desktopPath": "assets/vis-s06-hveragerdi-eric-alice.png",
    "sha256": "7e7f017c10bcc5f86621bc80991f9d2767733e471451c0d4ac330b3b642000ca",
    "sourceBlobSha": "1d7dae73ea8ee61f9c8213141857509669f2fcd8",
    "dimensions": "941x1672"
  },
  {
    "id": "s08-guesthouse-strap",
    "desktopPath": "assets/vis-s08-guesthouse-strap.png",
    "sha256": "9533065cef3a31780e71b4f4de8c7325cc3a6dd48bb14f34079a02d03154abdf",
    "sourceBlobSha": "c46b5475f93f9d8a0f3654849080cf8e59a87a9e",
    "dimensions": "941x1672"
  },
  {
    "id": "s16-kitchen-soup",
    "desktopPath": "assets/vis-s16-kitchen-soup.png",
    "sha256": "65ef2c909502a7912d1799f2ba97d537c0a03b5d99f85d29fef6a8cb9c2147c6",
    "sourceBlobSha": "c2116c161445597c76f47d449aba7af9ca9293b1",
    "dimensions": "941x1672"
  },
  {
    "id": "s17-hofn-guesthouse",
    "desktopPath": "assets/vis-s17-hofn-guesthouse.png",
    "sha256": "ac09e422a2502d7f243c5be0303988ea467b093d9581908e1c65728cc0c4bd85",
    "sourceBlobSha": "553e454001aefb3fdd158bde945012fd7d68d424",
    "dimensions": "941x1672"
  },
  {
    "id": "s20-hofn-damir-kitchen",
    "desktopPath": "assets/vis-s20-hofn-damir-kitchen.png",
    "sha256": "7af1f46bb7427bcbbc312598ab40fd1a8ac074c33415e57ccecd3d67ce4b7eb1",
    "sourceBlobSha": "0b29f538fe224f6c186319d14f090041e5e1d5fa",
    "dimensions": "941x1672"
  },
  {
    "id": "s21-alice-hofn-room",
    "desktopPath": "assets/vis-s21-alice-hofn-room.png",
    "sha256": "89669ca893d8b7cfc157d734962eef85ca9749a2f98120e99afa39f0f5a9e588",
    "sourceBlobSha": "e91e9580095ad0543332f2a60db23534e3f0e662",
    "dimensions": "941x1672"
  },
  {
    "id": "s10-vik-road-song",
    "desktopPath": "assets/vis-s10-vik-road-song.png",
    "sha256": "19fac68e95c05b60102651bc5019ff5039a5326d1bde4a6e5ffa05b8896cd0f8",
    "sourceBlobSha": "4f5e3aac4494fc5aa2d2a8e4e45cff87554c7c7d",
    "dimensions": "941x1672"
  },
  {
    "id": "s12-vik-cafe-damir",
    "desktopPath": "assets/vis-s12-vik-cafe-damir.png",
    "sha256": "a97c3311d0c181e54e083e741fbea1b0ca46d073ce5c53b050702ad14a0e36a4",
    "sourceBlobSha": "e04048f8fb5c2771c91f1a83d80ee66e3f886b4f",
    "dimensions": "941x1672"
  },
  {
    "id": "s13-skaftafell-travelers",
    "desktopPath": "assets/vis-s13-skaftafell-travelers.webp",
    "sha256": "0c299238e5d7c7668564a79370c21c3fd6b043b20f26a98570c0c85807889762",
    "sourceBlobSha": "d0fe561c254510a595605f6855d0087a2b665d8a",
    "dimensions": "941x1672"
  },
  {
    "id": "s14-skaftafell-pace",
    "desktopPath": "assets/vis-s14-skaftafell-pace.png",
    "sha256": "c1b822b1f34851dd240b55f3003a8d0d38179bf7db0e441a3b686f23e557e345",
    "sourceBlobSha": "9dfcef8bc1bf70e3f9777e9a00d711345f6cb2eb",
    "dimensions": "941x1672"
  },
  {
    "id": "s18-hofn-dance-lights",
    "desktopPath": "assets/vis-s18-hofn-dance-lights.webp",
    "sha256": "f1d8bcda88794c68a9cc0411b703bb82cfd0882f2737ea32640b26828a2c7a33",
    "sourceBlobSha": "935dd1c3966466761a5a167d2dee9dbe7e3b54ed",
    "dimensions": "941x1672"
  },
  {
    "id": "s28-hverfjall-hood",
    "desktopPath": "assets/vis-s28-hverfjall-hood.png",
    "sha256": "1c5b2e669a9953246c17772e2a9ef33224ac484fb7da0dfc92f9ba15b6061f30",
    "sourceBlobSha": "241f0e2edb1dccc9cc4d757a51f1502afc196e97",
    "dimensions": "390x844"
  },
  {
    "id": "s29-nick-playback",
    "desktopPath": "assets/vis-s29-nick-playback.webp",
    "sha256": "794d96c2689eb6dfb1924184fecf5216a022f152809eff8e2feef6b8bfd1b0ac",
    "sourceBlobSha": "2dc6c3cbc5195c10d6e9269883748a8b2cfe370b",
    "dimensions": "941x1672"
  },
  {
    "id": "s31-alice-independent-evening",
    "desktopPath": "assets/vis-s31-alice-independent-evening.webp",
    "sha256": "a77305a0969f573327791ef2e18feaaf69129d9407fa896ca2f7a4fd9dcb6180",
    "sourceBlobSha": "54ce55de03c5b0c37bf2553ee052446a72ff7a07",
    "dimensions": "941x1672"
  },
  {
    "id": "s32-eric-calendar-crossroads",
    "desktopPath": "assets/vis-s32-eric-calendar-crossroads.png",
    "sha256": "9bbddaaafc0cb13262d049b62453749960421983298c9cdf4cf69e13a71aae2d",
    "sourceBlobSha": "d0fe52920492163f52f67f11900da766fe7731e1",
    "dimensions": "941x1672"
  },
  {
    "id": "s34-cancelled-evening",
    "desktopPath": "assets/vis-s34-cancelled-evening.webp",
    "sha256": "ada136cd36903a05bf4846d4f755be97435026ed56e66dae23bc100262b5b5e7",
    "sourceBlobSha": "12177ce30d852611ffe8d1ac325dffd76c43035e",
    "dimensions": "941x1672"
  },
  {
    "id": "s37-eric-alice-cafe",
    "desktopPath": "assets/vis-s37-eric-alice-cafe.webp",
    "sha256": "d006a0fa4385d4a0bf6d146187801e34b765a6a4a32a7569cc113ed8d1e3a14c",
    "sourceBlobSha": "51cf93c70da6278163af693fddd77bdcfba168a9",
    "dimensions": "941x1672"
  },
  {
    "id": "s44-eric-epilogue-month-later",
    "desktopPath": "assets/vis-s44-eric-epilogue-month-later.png",
    "sha256": "ef6869ce864369e5ee8384f2aed0cde47aa7ccbcebed1d0b645fab350d4dcb9e",
    "sourceBlobSha": "8b057f7ac7bb4a925071037333f36f164d020ba6",
    "dimensions": "941x1672"
  },
  {
    "id": "s45-nick-home-epilogue-month-later",
    "desktopPath": "assets/vis-s45-nick-home-epilogue-month-later.png",
    "sha256": "5d0835e92bc326bc7a6d46f92b23f805a2cea8a154ef1fa5e89456c27d3119bb",
    "sourceBlobSha": "847b0837bd0f68291eda5def594ff494b9970e3d",
    "dimensions": "941x1672"
  },
  {
    "id": "s46-damir-epilogue-month-later",
    "desktopPath": "assets/vis-s46-damir-epilogue-month-later.png",
    "sha256": "0d6b51f9a549d67ddf0a38d2981257ffa450781171745123837c196c57ba9d18",
    "sourceBlobSha": "bd61416e4bbd32bc68c51c3847fe93ed92b26259",
    "dimensions": "941x1672"
  },
  {
    "id": "s47-alice-home-epilogue-month-later",
    "desktopPath": "assets/vis-s47-alice-home-epilogue-month-later.png",
    "sha256": "085651ef09d16d2ecb3d861fc72184644e53c89ac198f25f9b4851bf6fb59792",
    "sourceBlobSha": "b1940309d80aafc3cdea39999b1332c6857f5d8a",
    "dimensions": "941x1672"
  },
  {
    "id": "s49-reykjahlid-window-dance",
    "desktopPath": "assets/vis-s49-reykjahlid-window-dance.png",
    "sha256": "b08be8ce1a6004a42a4450892001fd24ad48b11b29054ec4bd632bd42e760de4",
    "sourceBlobSha": "220dbac0081e0ba9febe8b20a5ed4117760bd346",
    "dimensions": "390x844"
  },
  {
    "id": "s52-glove-found",
    "desktopPath": "assets/vis-s52-glove-found.webp",
    "sha256": "65c062d5b9e49935bbab3a94d63f1a2d0e5cbe84773bb335d5d9bb0781e74528",
    "sourceBlobSha": "597bbd26c12fe378849b11d9a91349bd60e696e5",
    "dimensions": "941x1672"
  },
  {
    "id": "s56-cafe-musicians",
    "desktopPath": "assets/vis-s56-cafe-musicians.webp",
    "sha256": "e434c8412c5c80542f3ba839bed19934984c97009a3f6f9b4aaec370822d6d8b",
    "sourceBlobSha": "d0f37d5856baa968aceea9d34ba85b4fe974754e",
    "dimensions": "941x1672"
  },
  {
    "id": "s62-alice-bookstore-choice-corrected",
    "desktopPath": "assets/vis-s62-alice-bookstore-choice-corrected.png",
    "sha256": "d451dc921a48e214341b8e95a33a0e9cec5d393c9171b429891afd119379b6ad",
    "sourceBlobSha": "cfec680755342a76db186e3131813c019b2f683c",
    "dimensions": "940x1672"
  },
  {
    "id": "s63-alice-solo-concert",
    "desktopPath": "assets/vis-s63-alice-solo-concert.webp",
    "sha256": "bd10b89eb9e08320dd8ca2c384e658e5d8dfc3b8c075bd2eeaabce65c5108d8b",
    "sourceBlobSha": "32538fe7d3c6097b489dccd403a4bcf323fdcdff",
    "dimensions": "941x1672"
  },
  {
    "id": "s16-guesthouse-help",
    "desktopPath": "assets/vis-s16-guesthouse-help.png",
    "sha256": "50f5353ffacf349dcf7c13709ac654a03b9eb7112af16924e9f1e6fba7193550",
    "sourceBlobSha": "f35048765ced4f56d65a5c9dd194bc3f38fb5220",
    "dimensions": "981x1602"
  },
  {
    "id": "s24-nick-pier-consent",
    "desktopPath": "assets/vis-s24-nick-pier-consent.png",
    "sha256": "404c4e2501a0f0c12096b0cb2b8f7306bab8d40e5de25e8a23f9c73b2f99729a",
    "sourceBlobSha": "3721da954d6cf7071e32e61714f096b067a24a34",
    "dimensions": "962x1635"
  },
  {
    "id": "s25-damir-clarity-talk",
    "desktopPath": "assets/vis-s25-damir-clarity-talk.png",
    "sha256": "2f38ecf909d4c9d3b2dab5aeab000f3b9c25884c1fb53ead73dcc0f4e360fbab",
    "sourceBlobSha": "24dfa8a8bbd61114913d746c69d37417c9b36db1",
    "dimensions": "968x1625"
  }
];
test('all reviewed restored original portraits switch only on mobile and retain pinned bytes',()=>{
 for(const row of newlyRestored){
  const entry=active.get(row.id);assert.ok(entry,row.id);assert.equal(entry.desktopPath,row.desktopPath);assert.equal(entry.sha256,row.sha256);assert.equal(entry.sourceBlobSha,row.sourceBlobSha);assert.equal(entry.dimensions,row.dimensions);
  const desktop=entry.desktopPath.split('/').at(-1),portrait=entry.portraitPath.split('/').at(-1);
  const bytes=readFileSync(join(studio,entry.portraitPath));assert.equal(sha256(bytes),row.sha256);assert.equal(createHash('sha1').update(Buffer.from(`blob ${bytes.length}\0`)).update(bytes).digest('hex'),row.sourceBlobSha);
  assert.equal(originalCgSource(desktop,390),portrait);assert.equal(originalCgSource(desktop,1920),desktop);assert.equal(originalCgMobileMode(desktop,390),'portrait');
 }
 for(const id of ['s19-hofn-pool','s27-egilsstadir-boardwalk','s33-nick-teaser-reveal','s53-nick-no-camera-pool']) assert.equal(active.has(id),false,'unreviewed or inconsistent source '+id);
});


test('all admitted mobile proof IDs conform to the native Studio 64-character contract', () => {
  const proof=JSON.parse(readFileSync(join(studio,'narrative-assets.json'),'utf8'));
  assert.equal(Object.keys(proof.mobileAssets).length,mobile.entries.length);
  for(const entry of mobile.entries){
    assert.match(entry.id,/^[a-z][a-z0-9_-]{0,63}$/,entry.id);
    assert.equal(proof.mobileAssets[entry.id]?.portraitPath,entry.portraitPath,entry.id);
    assert.equal(proof.mobileAssets[entry.id]?.sha256,entry.sha256,entry.id);
  }
});