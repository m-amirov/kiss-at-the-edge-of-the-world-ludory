// Run only on a host with real Chromium: npm install --no-save --package-lock=false playwright@1.62.1
// This exercises the actual Studio-owned static game, not a synthetic renderer fixture.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat, mkdir, copyFile } from 'node:fs/promises';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { s38Paused } from '../game-studio/src/scenes/s38.js';
import { s39Active, s39Common } from '../game-studio/src/scenes/s39.js';

const gameRoot = fileURLToPath(new URL('../game-studio/', import.meta.url));
const evidenceDir = resolve(process.env.M4_BROWSER_EVIDENCE_DIR || 'artifacts/m4-browser-qa');
const types = new Map([['.html', 'text/html'], ['.js', 'text/javascript'], ['.json', 'application/json'],
  ['.css', 'text/css'], ['.svg', 'image/svg+xml'], ['.webp', 'image/webp'], ['.png', 'image/png'], ['.ogg', 'audio/ogg'], ['.mp3', 'audio/mpeg']]);
const mobileCgCompositions = new Map([
  ['s01-alice-carousel-phone', 'a1-portrait-original'],
  ['s01-alice-damir-back-seat', 'a1-portrait-original'],
  ['s01-alice-eric-front-seat', 'a1-portrait-original'],
  ['s01-alice-eric-nick-arrival', 'a1-portrait-original'],
  ['s01-alice-nick-back-seat', 'a1-portrait-original'],
  ['s01-alice-nick-first-meeting', 'a1-portrait-original'],
  ['s01-alice-nick-suitcase-off-belt', 'a1-portrait-original'],
  ['s01-four-friends-damir-coffee-reunion', 'a1-portrait-original'],
  ['s02-alice-calls-editor-at-cafe', 'a1-portrait-original'],
  ['s02-cafe-alice-damir-respects-boundaries', 'a1-portrait-original'],
  ['s02-cafe-damir-tension', 'a1-portrait-original'],
  ['s02-cafe-eric-map-and-alice-notes', 'a1-portrait-original'],
  ['s02-damir-appointment-in-van', 'a1-portrait-original'],
  ['s02-eric-damir-van-conversation', 'a1-portrait-original'],
  ['s02-eric-nick-radio-dialogue', 'a1-portrait-original'],
  ['s02-group-interview-at-cafe', 'a1-portrait-original'],
  ['s38-alice-nick-camera-free-square-bench', 'a1-portrait-original'],
  ['s39-damir-invites-alice-to-buy-bread', 'a1-portrait-original'],
  ['s39-alice-damir-musical-postcard-shop', 'a1-portrait-original'],
  ['damir-coffee-cg', 'a2-s03'],
  ['s07-kitchen-pasta', 'a1-s07'],
  ['s07-kitchen-cards', 'a1-s07'],
  ['s26-eric-choice', 'a2-s26'],
  ['s26-nick-choice', 'a2-s26'],
  ['s26-damir-choice', 'a2-s26'],
  ['s26-alice-choice', 'a2-s26'],
  ['s26-alice-group-decision', 'a1-portrait-original'],
  ['s38-alice-nick-ordinary-day', 'a2-group'],
  ['s39-alice-damir-cafe', 'a2-s39'],
  ['s39-alice-damir-cafe-walk', 'a2-s39'],
]);
const mobileCgSources = new Map([
  ['s04-mitten-left-on-post', 'vis-s04-mitten-left-on-post-portrait.png'],
  ['s04-return-van-nick-wakes', 'vis-s04-return-van-nick-wakes-portrait.png'],
  ['s04-alice-damir-understood-silence', 'vis-s04-alice-damir-understood-silence-portrait.png'],

  ['s04-alice-nick-water-path', 'vis-s04-alice-nick-water-path-portrait.png'],
  ['s04-nick-shows-mitten-frame', 'vis-s04-nick-shows-mitten-frame-portrait.png'],
  ['s04-damir-alice-walk-conversation', 'vis-s04-damir-alice-walk-conversation-portrait.png'],
  ['s04-four-friends-chocolate-bench', 'vis-s04-four-friends-chocolate-bench-portrait.png'],

  ['s04-nick-holds-lost-mitten', 'vis-s04-nick-holds-lost-mitten-portrait.png'],
  ['s04-alice-eric-overheard-question', 'vis-s04-alice-eric-overheard-question-portrait.png'],

  ['s04-four-friends-windy-trail', 'vis-s04-four-friends-windy-trail-portrait.png'],
  ['s04-group-discovers-red-mitten', 'vis-s04-group-discovers-red-mitten-portrait.png'],
  ['s04-return-van-quiet-conversation', 'vis-s04-return-van-quiet-conversation-portrait.png'],

  ['s65-group-cleans-unlocked-kitchen', 'vis-s65-group-cleans-unlocked-kitchen-portrait.png'],

  ['s65-alice-photographs-sign', 'vis-s65-alice-photographs-sign-portrait.png'],

  ['s65-eric-bun-before-sharing', 'vis-s65-eric-bun-before-sharing-portrait.png'],

  ['s65-damir-arrives-with-nuts', 'vis-s65-damir-arrives-with-nuts-portrait.png'],

  ['s65-nick-accidental-frame-consent', 'vis-s65-nick-accidental-frame-consent-portrait.png'],

  ['s04-alice-reviews-consented-clip', 'vis-s04-alice-reviews-consented-clip-portrait.png'],
  ['s04-four-friends-timer-photo', 'vis-s04-four-friends-timer-photo-portrait.png'],

  ['s65-barefoot-nick-enters', 'vis-s65-barefoot-nick-enters-portrait.png'],

  ['s65-alice-eric-private-pause', 'vis-s65-alice-eric-private-pause-portrait.png'],

  ['s65-midnight-four-friends-laugh', 'vis-s65-midnight-four-friends-laugh-portrait.png'],

  ['s65-nick-asks-photo-permission', 'vis-s65-nick-asks-photo-permission-portrait.png'],

  ['s04-nick-asks-camera-consent', 'vis-s04-nick-asks-camera-consent-portrait.png'],

  ['s04-damir-hat-joke', 'vis-s04-damir-hat-joke-portrait.png'],
  ['s04-nick-camera-away', 'vis-s04-nick-camera-away-portrait.png'],

  ['s02-alice-route-map-in-van', 'vis-s02-alice-route-map-in-van-portrait.png'],

  ['s03-alice-editor-morning-call', 'vis-s03-alice-editor-morning-call-portrait.png'],
  ['s03-alice-career-notebook', 'vis-s03-alice-career-notebook-portrait.png'],

  ['s02-cafe-alice-damir-respects-boundaries', 'vis-s02-cafe-alice-damir-respects-boundaries-portrait.png'],

  ['s02-cafe-eric-map-and-alice-notes', 'vis-s02-cafe-eric-map-and-alice-notes-portrait.png'],

  ['s02-eric-damir-van-conversation', 'vis-s02-eric-damir-van-conversation-portrait.png'],

  ['s02-cafe-damir-tension', 'vis-s02-cafe-damir-tension-portrait.png'],

  ['s02-group-interview-at-cafe', 'vis-s02-group-interview-at-cafe-portrait.png'],

  ['s02-alice-calls-editor-at-cafe', 'vis-s02-alice-calls-editor-at-cafe-portrait.png'],

  ['s02-damir-appointment-in-van', 'vis-s02-damir-appointment-in-van-portrait.png'],

  ['s02-eric-nick-radio-dialogue', 'vis-s02-eric-nick-radio-dialogue-portrait.png'],

  ['s01-alice-carousel-phone', 'vis-s01-alice-carousel-phone-portrait.png'],
  ['s01-alice-nick-first-meeting', 'vis-s01-alice-nick-first-meeting-portrait.png'],
  ['s01-alice-nick-suitcase-off-belt', 'vis-s01-alice-nick-suitcase-off-belt-portrait.png'],
  ['s01-alice-eric-nick-arrival', 'vis-s01-alice-eric-nick-arrival-portrait.png'],
  ['s01-four-friends-damir-coffee-reunion', 'vis-s01-four-friends-damir-coffee-reunion-portrait.png'],
  ['s01-alice-eric-front-seat', 'vis-s01-alice-eric-front-seat-portrait.png'],
  ['s01-alice-nick-back-seat', 'vis-s01-alice-nick-back-seat-portrait.png'],
  ['s01-alice-damir-back-seat', 'vis-s01-alice-damir-back-seat-portrait.png'],

  ['s45-alice-nick-consensual-forehead-touch-after-kiss', 'vis-s45-alice-nick-consensual-forehead-touch-after-kiss-portrait.png'],
  ['s31-alice-asks-host-and-saves-bakery-address', 'vis-s31-alice-asks-host-and-saves-bakery-address-portrait.png'],
  ['s17-alice-considers-four-coats-in-hofn-hall', 'vis-s17-alice-considers-four-coats-in-hofn-hall-portrait.png'],
  ['s02-nick-shares-half-bun-as-group-leaves-cafe', 'vis-s02-nick-shares-half-bun-as-group-leaves-cafe-portrait.png'],
  ['s51-alice-reflects-before-return-to-reykjavik', 'vis-s51-alice-reflects-before-return-to-reykjavik-portrait.png'],
  ['s51-alice-finds-handdrawn-honest-card-agreement', 'vis-s51-alice-finds-handdrawn-honest-card-agreement-portrait.png'],
  ['s35-alice-receives-editor-new-angle-message', 'vis-s35-alice-receives-editor-new-angle-message-portrait.png'],
  ['s35-alice-reads-problematic-editorial-draft-in-cafe', 'vis-s35-alice-reads-problematic-editorial-draft-in-cafe-portrait.png'],
  ['s08-alice-damir-laugh-with-two-coffee-mugs-by-window', 'vis-s08-alice-damir-laugh-with-two-coffee-mugs-by-window-portrait.png'],
  ['s08-alice-looks-back-damir-closes-overfull-backpack', 'vis-s08-alice-looks-back-damir-closes-overfull-backpack-portrait.png'],
  ['s08-alice-returns-to-private-notebook-two-observations', 'vis-s08-alice-returns-to-private-notebook-two-observations-portrait.png'],
  ['s40-alice-smiles-at-friends-walk-coffee-reply', 'vis-s40-alice-smiles-at-friends-walk-coffee-reply-portrait.png'],
  ['s40-alice-notes-band-name-for-herself', 'vis-s40-alice-notes-band-name-for-herself-portrait.png'],
  ['s40-alice-smiles-and-closes-laptop-after-writing', 'vis-s40-alice-smiles-and-closes-laptop-after-writing-portrait.png'],
  ['s64-nick-passes-hostess-note-alice-keeps-her-book', 'vis-s64-nick-passes-hostess-note-alice-keeps-her-book-portrait.png'],
  ['s64-alice-marks-week-without-travel-on-trail', 'vis-s64-alice-marks-week-without-travel-on-trail-portrait.png'],
  ['s64-alice-rereads-proposal-at-guesthouse-before-send', 'vis-s64-alice-rereads-proposal-at-guesthouse-before-send-portrait.png'],
  ['s52-nick-sees-small-empty-photo-frame-silent-film-callback', 'vis-s52-nick-sees-small-empty-photo-frame-silent-film-callback-portrait.png'],
  ['s52-alice-recognizes-similar-puffin-postcard-callback', 'vis-s52-alice-recognizes-similar-puffin-postcard-callback-portrait.png'],
  ['s52-cafe-owner-offers-unrelated-small-child-mitten', 'vis-s52-cafe-owner-offers-unrelated-small-child-mitten-portrait.png'],
  ['s29-alice-films-nick-unposed-face-in-wind', 'vis-s29-alice-films-nick-unposed-face-in-wind-portrait.png'],
  ['s29-alice-picks-absurd-puffin-postcard-nick-matches-stamp', 'vis-s29-alice-picks-absurd-puffin-postcard-nick-matches-stamp-portrait.png'],
  ['s29-nick-offers-alice-usb-card-reader-at-van', 'vis-s29-nick-offers-alice-usb-card-reader-at-van-portrait.png'],
  ['s29-alice-speaks-to-nick-with-camera-on-bench', 'vis-s29-alice-speaks-to-nick-with-camera-on-bench-portrait.png'],
  ['s22-alice-quiet-road-request-after-dinner-memory', 'vis-s22-alice-quiet-road-request-after-dinner-memory-portrait.png'],
  ['s22-alice-eric-evening-seydisfjordur-fishing-harbor-walk', 'vis-s22-alice-eric-evening-seydisfjordur-fishing-harbor-walk-portrait.png'],
  ['s22-nick-records-consented-luggage-unload-at-seydisfjordur', 'vis-s22-nick-records-consented-luggage-unload-at-seydisfjordur-portrait.png'],
  ['s24-alice-confirms-smokehouse-question-on-walk-home', 'vis-s24-alice-confirms-smokehouse-question-on-walk-home-portrait.png'],
  ['s24-nick-invites-camera-free-evening-without-answer-now', 'vis-s24-nick-invites-camera-free-evening-without-answer-now-portrait.png'],
  ['s24-nick-brief-hand-assistance-off-low-pier-planks', 'vis-s24-nick-brief-hand-assistance-off-low-pier-planks-portrait.png'],
  ['s63-alice-notes-next-music-venue-from-local-woman', 'vis-s63-alice-notes-next-music-venue-from-local-woman-portrait.png'],
  ['s63-alice-keeps-concert-ticket-in-book-private-note', 'vis-s63-alice-keeps-concert-ticket-in-book-private-note-portrait.png'],
  ['s63-alice-sets-alarm-after-group-departure-message', 'vis-s63-alice-sets-alarm-after-group-departure-message-portrait.png'],
  ['s63-nick-smiles-alice-returns-concert-with-tea', 'vis-s63-nick-smiles-alice-returns-concert-with-tea-portrait.png'],
  ['s63-violinist-writes-melody-on-alice-ticket', 'vis-s63-violinist-writes-melody-on-alice-ticket-portrait.png'],
  ['s50-eric-signs-postcard-for-sister-with-wooden-bird', 'vis-s50-eric-signs-postcard-for-sister-with-wooden-bird-portrait.png'],
  ['s50-eric-recalls-sister-changing-game-rules', 'vis-s50-eric-recalls-sister-changing-game-rules-portrait.png'],
  ['s50-eric-keeps-paper-bird-motif-bookmark', 'vis-s50-eric-keeps-paper-bird-motif-bookmark-portrait.png'],
  ['s50-alice-writes-private-line-on-postcard', 'vis-s50-alice-writes-private-line-on-postcard-portrait.png'],
  ['s50-eric-shows-childhood-potato-flatbread-recipe', 'vis-s50-eric-shows-childhood-potato-flatbread-recipe-portrait.png'],
  ['s49-eric-invites-alice-to-window-seat-quiet-callback', 'vis-s49-eric-invites-alice-to-window-seat-quiet-callback-portrait.png'],
  ['s49-alice-initiates-dance-familiar-melody-callback', 'vis-s49-alice-initiates-dance-familiar-melody-callback-portrait.png'],
  ['s49-eric-returns-alices-scarf-at-stairs-goodnight', 'vis-s49-eric-returns-alices-scarf-at-stairs-goodnight-portrait.png'],
  ['s49-alice-eric-cold-lakeshore-single-lamp-reflection', 'vis-s49-alice-eric-cold-lakeshore-single-lamp-reflection-portrait.png'],
  ['s41-alice-reflects-on-facts-before-editor-call', 'vis-s41-alice-reflects-on-facts-before-editor-call-portrait.png'],
  ['s41-alice-solo-hot-chocolate-without-editor-messages', 'vis-s41-alice-solo-hot-chocolate-without-editor-messages-portrait.png'],
  ['s41-four-friends-camera-free-waterfront-walk', 'vis-s41-four-friends-camera-free-waterfront-walk-portrait.png'],
  ['s41-four-friends-arrive-reykjavik-luggage-thermos', 'vis-s41-four-friends-arrive-reykjavik-luggage-thermos-portrait.png'],
  ['s33-alice-takes-time-before-group-dinner', 'vis-s33-alice-takes-time-before-group-dinner-portrait.png'],
  ['s33-alice-nick-silent-shared-van-after-deletion', 'vis-s33-alice-nick-silent-shared-van-after-deletion-portrait.png'],
  ['s33-alice-reads-closed-access-confirmation-on-own-time', 'vis-s33-alice-reads-closed-access-confirmation-on-own-time-portrait.png'],
  ['s33-nick-closes-laptop-before-rework', 'vis-s33-nick-closes-laptop-before-rework-portrait.png'],
  ['s33-alice-nick-review-earlier-edit-and-set-limits', 'vis-s33-alice-nick-review-earlier-edit-and-set-limits-portrait.png'],
  ['s32-alice-notes-time-place-and-cooled-bun-only', 'vis-s32-alice-notes-time-place-and-cooled-bun-only-portrait.png'],
  ['s32-eric-leaves-forgotten-scarf-by-closed-door', 'vis-s32-eric-leaves-forgotten-scarf-by-closed-door-portrait.png'],
  ['s32-alice-honest-ending-no-shared-winter-promise', 'vis-s32-alice-honest-ending-no-shared-winter-promise-portrait.png'],
  ['s32-eric-gives-alice-bun-bag-without-pressure', 'vis-s32-eric-gives-alice-bun-bag-without-pressure-portrait.png'],
  ['s32-alice-asks-time-apart-eric-listens', 'vis-s32-alice-asks-time-apart-eric-listens-portrait.png'],
  ['s23-alice-saves-draft-and-sets-tomorrow-reminder', 'vis-s23-alice-saves-draft-and-sets-tomorrow-reminder-portrait.png'],
  ['s23-alice-closes-laptop-after-marina-reply', 'vis-s23-alice-closes-laptop-after-marina-reply-portrait.png'],
  ['s23-alice-confirms-tomorrow-smokehouse-visit-by-phone', 'vis-s23-alice-confirms-tomorrow-smokehouse-visit-by-phone-portrait.png'],
  ['s23-group-returns-to-van-bread-four-cups-gull-joke', 'vis-s23-group-returns-to-van-bread-four-cups-gull-joke-portrait.png'],
  ['s43-alice-walks-city-alone-with-phone-off', 'vis-s43-alice-walks-city-alone-with-phone-off-portrait.png'],
  ['s43-alice-tells-acquaintance-about-road-and-pauses', 'vis-s43-alice-tells-acquaintance-about-road-and-pauses-portrait.png'],
  ['s43-alice-independent-evening-before-choice', 'vis-s43-alice-independent-evening-before-choice-portrait.png'],
  ['s43-group-dinner-empty-harbor-frame-and-tea', 'vis-s43-group-dinner-empty-harbor-frame-and-tea-portrait.png'],
  ['s43-alice-reviews-and-finishes-editorial-letter', 'vis-s43-alice-reviews-and-finishes-editorial-letter-portrait.png'],
  ['s43-alice-chooses-modern-city-book-in-bookstore', 'vis-s43-alice-chooses-modern-city-book-in-bookstore-portrait.png'],
  ['s34-alice-rewrites-article-on-floor-beside-suitcase', 'vis-s34-alice-rewrites-article-on-floor-beside-suitcase-portrait.png'],
  ['s34-closed-route-group-discusses-tomorrow-opposite-sides', 'vis-s34-closed-route-group-discusses-tomorrow-opposite-sides-portrait.png'],
  ['s34-damir-leaves-toward-stairs-alice-chosen-pause', 'vis-s34-damir-leaves-toward-stairs-alice-chosen-pause-portrait.png'],
  ['s34-alice-walks-alone-with-coffee-phone-pocket', 'vis-s34-alice-walks-alone-with-coffee-phone-pocket-portrait.png'],
  ['s34-damir-shares-clinic-date-and-own-decision', 'vis-s34-damir-shares-clinic-date-and-own-decision-portrait.png'],
  ['s34-alice-reads-marina-morning-letter-uneasy', 'vis-s34-alice-reads-marina-morning-letter-uneasy-portrait.png'],
  ['s12-alice-damir-chosen-ten-minute-hot-chocolate', 'vis-s12-alice-damir-chosen-ten-minute-hot-chocolate-portrait.png'],
  ['s12-alice-walks-back-to-guesthouse-alone', 'vis-s12-alice-walks-back-to-guesthouse-alone-portrait.png'],
  ['s12-damir-holds-cafe-door-alice-zips-jacket', 'vis-s12-damir-holds-cafe-door-alice-zips-jacket-portrait.png'],
  ['s12-alice-notes-bus-route-after-damir-points', 'vis-s12-alice-notes-bus-route-after-damir-points-portrait.png'],
  ['s12-alice-writes-promised-action-in-notebook-alone', 'vis-s12-alice-writes-promised-action-in-notebook-alone-portrait.png'],
  ['s12-nick-places-folded-towels-and-hostess-thanks', 'vis-s12-nick-places-folded-towels-and-hostess-thanks-portrait.png'],
  ['s12-alice-damir-yield-at-shared-corridor-basin', 'vis-s12-alice-damir-yield-at-shared-corridor-basin-portrait.png'],
  ['s25-eric-shows-alice-two-course-testing-messages', 'vis-s25-eric-shows-alice-two-course-testing-messages-portrait.png'],
  ['s25-alice-returns-eric-course-page-with-two-questions', 'vis-s25-alice-returns-eric-course-page-with-two-questions-portrait.png'],
  ['s25-nick-shows-alice-producer-reply-with-damir', 'vis-s25-nick-shows-alice-producer-reply-with-damir-portrait.png'],
  ['s25-alice-records-hostess-after-permission-at-smokehouse', 'vis-s25-alice-records-hostess-after-permission-at-smokehouse-portrait.png'],
  ['s25-damir-holds-door-as-alice-reaches-for-jacket', 'vis-s25-damir-holds-door-as-alice-reaches-for-jacket-portrait.png'],
  ['s25-three-friends-offer-alice-independent-trip', 'vis-s25-three-friends-offer-alice-independent-trip-portrait.png'],
  ['s56-group-listens-to-music-on-paused-route', 'vis-s56-group-listens-to-music-on-paused-route-portrait.png'],
  ['s56-alice-damir-laugh-about-new-chorus', 'vis-s56-alice-damir-laugh-about-new-chorus-portrait.png'],
  ['s56-damir-points-out-cafe-for-future-food-stop', 'vis-s56-damir-points-out-cafe-for-future-food-stop-portrait.png'],
  ['s56-alice-damir-pause-at-hotel-door-without-promises', 'vis-s56-alice-damir-pause-at-hotel-door-without-promises-portrait.png'],
  ['s56-damir-wet-sleeve-drips-near-alices-boot', 'vis-s56-damir-wet-sleeve-drips-near-alices-boot-portrait.png'],
  ['s56-alice-keeps-new-evening-without-promises', 'vis-s56-alice-keeps-new-evening-without-promises-portrait.png'],
  ['s56-alice-chooses-slow-dance-with-damir', 'vis-s56-alice-chooses-slow-dance-with-damir-portrait.png'],
  ['s36-group-talks-about-radio-with-repair-receipt', 'vis-s36-group-talks-about-radio-with-repair-receipt-portrait.png'],
  ['s36-group-visits-small-cafe-after-repair-walk', 'vis-s36-group-visits-small-cafe-after-repair-walk-portrait.png'],
  ['s36-alice-writes-private-observations-during-repair-wait', 'vis-s36-alice-writes-private-observations-during-repair-wait-portrait.png'],
  ['s36-group-organizes-coffee-while-eric-talks-to-mechanic', 'vis-s36-group-organizes-coffee-while-eric-talks-to-mechanic-portrait.png'],
  ['s36-alice-reflects-how-to-spend-repair-wait', 'vis-s36-alice-reflects-how-to-spend-repair-wait-portrait.png'],
  ['s36-mechanic-explains-resolved-tire-puncture', 'vis-s36-mechanic-explains-resolved-tire-puncture-portrait.png'],
  ['s36-damir-brings-coffee-while-eric-rests-at-garage', 'vis-s36-damir-brings-coffee-while-eric-rests-at-garage-portrait.png'],
  ['s36-alice-puts-found-glove-in-van-door-pocket', 'vis-s36-alice-puts-found-glove-in-van-door-pocket-portrait.png'],
  ['s60-alice-shares-four-uneven-chocolate-pieces', 'vis-s60-alice-shares-four-uneven-chocolate-pieces-portrait.png'],
  ['s60-nick-presents-crooked-napkin-route-to-alice', 'vis-s60-nick-presents-crooked-napkin-route-to-alice-portrait.png'],
  ['s60-alice-repairs-wooden-bird-head-with-tape', 'vis-s60-alice-repairs-wooden-bird-head-with-tape-portrait.png'],
  ['s60-group-reacts-to-intact-wooden-bird-talisman', 'vis-s60-group-reacts-to-intact-wooden-bird-talisman-portrait.png'],
  ['s60-four-friends-show-intact-souvenirs-during-blackout', 'vis-s60-four-friends-show-intact-souvenirs-during-blackout-portrait.png'],
  ['s60-blackout-dinner-damir-discovers-lemon-on-bread', 'vis-s60-blackout-dinner-damir-discovers-lemon-on-bread-portrait.png'],
  ['s18-eric-selects-saved-song-for-future-drive', 'vis-s18-eric-selects-saved-song-for-future-drive-portrait.png'],
  ['s18-alice-eric-polite-goodbye-at-guesthouse-door', 'vis-s18-alice-eric-polite-goodbye-at-guesthouse-door-portrait.png'],
  ['s18-alice-eric-return-walk-without-handholding', 'vis-s18-alice-eric-return-walk-without-handholding-portrait.png'],
  ['s18-eric-returns-scarf-and-notes-song-on-map', 'vis-s18-eric-returns-scarf-and-notes-song-on-map-portrait.png'],
  ['s18-eric-thanks-alice-for-detour-notebook', 'vis-s18-eric-thanks-alice-for-detour-notebook-portrait.png'],
  ['s18-eric-asks-about-tomorrows-seat-without-pressure', 'vis-s18-eric-asks-about-tomorrows-seat-without-pressure-portrait.png'],
  ['s18-four-friends-pack-in-hall-before-morning-departure', 'vis-s18-four-friends-pack-in-hall-before-morning-departure-portrait.png'],
  ['s18-host-pins-alices-safe-detour-diagram', 'vis-s18-host-pins-alices-safe-detour-diagram-portrait.png'],
  ['s28-alice-eric-sit-quietly-beside-car', 'vis-s28-alice-eric-sit-quietly-beside-car-portrait.png'],
  ['s28-alice-eric-dance-two-steps-at-car', 'vis-s28-alice-eric-dance-two-steps-at-car-portrait.png'],
  ['s28-eric-offers-alice-dry-socks-at-van', 'vis-s28-eric-offers-alice-dry-socks-at-van-portrait.png'],
  ['s28-alice-eric-read-parking-sign-together', 'vis-s28-alice-eric-read-parking-sign-together-portrait.png'],
  ['s28-eric-reveals-folded-backup-map', 'vis-s28-eric-reveals-folded-backup-map-portrait.png'],
  ['s28-alice-asks-eric-to-lead-return-path', 'vis-s28-alice-asks-eric-to-lead-return-path-portrait.png'],
  ['s28-alice-leads-marked-trail-at-fork', 'vis-s28-alice-leads-marked-trail-at-fork-portrait.png'],
  ['s62-alice-shows-group-cookbook-recipe-at-dinner', 'vis-s62-alice-shows-group-cookbook-recipe-at-dinner-portrait.png'],
  ['s62-alice-enjoys-hot-bun-with-phone-put-away', 'vis-s62-alice-enjoys-hot-bun-with-phone-put-away-portrait.png'],
  ['s62-alice-receives-friends-new-kettle-photo', 'vis-s62-alice-receives-friends-new-kettle-photo-portrait.png'],
  ['s62-alice-has-unhurried-breakfast-before-bookstore', 'vis-s62-alice-has-unhurried-breakfast-before-bookstore-portrait.png'],
  ['s62-alice-adds-line-to-unsent-letter', 'vis-s62-alice-adds-line-to-unsent-letter-portrait.png'],
  ['s62-alice-reflects-on-choosing-her-own-pace', 'vis-s62-alice-reflects-on-choosing-her-own-pace-portrait.png'],
  ['s62-alice-sits-alone-at-quiet-pool', 'vis-s62-alice-sits-alone-at-quiet-pool-portrait.png'],
  ['s62-alice-announces-a-day-of-her-own-to-group', 'vis-s62-alice-announces-a-day-of-her-own-to-group-portrait.png'],
  ['s53-nick-closes-alices-novel-after-book-exchange', 'vis-s53-nick-closes-alices-novel-after-book-exchange-portrait.png'],
  ['s53-alice-nick-discuss-future-coffee-without-filming-plans', 'vis-s53-alice-nick-discuss-future-coffee-without-filming-plans-portrait.png'],
  ['s53-alice-receives-photo-of-empty-memory-card-at-night', 'vis-s53-alice-receives-photo-of-empty-memory-card-at-night-portrait.png'],
  ['s53-nick-tells-eric-lost-glove-story-at-dinner', 'vis-s53-nick-tells-eric-lost-glove-story-at-dinner-portrait.png'],
  ['s53-alice-nick-choose-strange-city-postcard', 'vis-s53-alice-nick-choose-strange-city-postcard-portrait.png'],
  ['s53-alice-reflects-without-new-promises', 'vis-s53-alice-reflects-without-new-promises-portrait.png'],
  ['s53-nick-shows-confirmation-of-private-footage-deletion', 'vis-s53-nick-shows-confirmation-of-private-footage-deletion-portrait.png'],
  ['s53-nick-enjoys-warm-cinnamon-bun-without-phone', 'vis-s53-nick-enjoys-warm-cinnamon-bun-without-phone-portrait.png'],
  ['s38-alice-nick-camera-free-square-bench', 'vis-s38-alice-nick-camera-free-square-bench-portrait.png'],
  ['s39-damir-invites-alice-to-buy-bread', 'vis-s39-damir-invites-alice-to-buy-bread-portrait.png'],
  ['s39-alice-damir-musical-postcard-shop', 'vis-s39-alice-damir-musical-postcard-shop-portrait.png'],
  ['s39-alice-damir-repeat-unfamiliar-refrain', 'vis-s39-alice-damir-repeat-unfamiliar-refrain-portrait.png'],
  ['s39-alice-invites-damir-to-try-cafe-dish', 'vis-s39-alice-invites-damir-to-try-cafe-dish-portrait.png'],
  ['s39-damir-offers-separate-day-without-reproach', 'vis-s39-damir-offers-separate-day-without-reproach-portrait.png'],
  ['s39-damir-gives-plans-in-advance', 'vis-s39-damir-gives-plans-in-advance-portrait.png'],
  ['s39-alice-sets-alarm-for-morning-meeting', 'vis-s39-alice-sets-alarm-for-morning-meeting-portrait.png'],
  ['s39-alice-damir-share-everyday-stories', 'vis-s39-alice-damir-share-everyday-stories-portrait.png'],
  ['s39-damir-respects-no-renewed-romance', 'vis-s39-damir-respects-no-renewed-romance-portrait.png'],
  ['s39-alice-reflects-without-rewriting-the-past', 'vis-s39-alice-reflects-without-rewriting-the-past-portrait.png'],
  ['s21-alice-marks-bookstore-on-personal-map', 'vis-s21-alice-marks-bookstore-on-personal-map-portrait.png'],
  ['s21-alice-texts-friend-without-photo', 'vis-s21-alice-texts-friend-without-photo-portrait.png'],
  ['s21-alice-reviews-own-edits-with-private-notebook-closed', 'vis-s21-alice-reviews-own-edits-with-private-notebook-closed-portrait.png'],
  ['s21-alice-reads-marinas-morning-reply', 'vis-s21-alice-reads-marinas-morning-reply-portrait.png'],
  ['s21-four-friends-own-activities-after-alices-walk', 'vis-s21-four-friends-own-activities-after-alices-walk-portrait.png'],
  ['s21-alice-crosses-out-soup-receipt-note', 'vis-s21-alice-crosses-out-soup-receipt-note-portrait.png'],
  ['s21-ragna-labels-towels-as-alice-posts-note', 'vis-s21-ragna-labels-towels-as-alice-posts-note-portrait.png'],
  ['s57-alice-damir-laugh-about-neighbors-dog', 'vis-s57-alice-damir-laugh-about-neighbors-dog-portrait.png'],
  ['s57-nick-finds-charger-in-guesthouse-hall', 'vis-s57-nick-finds-charger-in-guesthouse-hall-portrait.png'],
  ['s57-alice-damir-return-with-no-new-promises', 'vis-s57-alice-damir-return-with-no-new-promises-portrait.png'],
  ['s57-alice-hugs-damir-and-wants-to-meet-again', 'vis-s57-alice-hugs-damir-and-wants-to-meet-again-portrait.png'],
  ['s57-alice-initiates-harbor-kiss', 'vis-s57-alice-initiates-harbor-kiss-portrait.png'],
  ['s57-alice-suggests-breakfast-together', 'vis-s57-alice-suggests-breakfast-together-portrait.png'],
  ['s57-alice-damir-watch-sunrise-on-stone-step', 'vis-s57-alice-damir-watch-sunrise-on-stone-step-portrait.png'],
  ['s57-alice-damir-walk-to-harbor-at-dawn', 'vis-s57-alice-damir-walk-to-harbor-at-dawn-portrait.png'],
  ['s57-alice-damir-stairway-morning-coffee', 'vis-s57-alice-damir-stairway-morning-coffee-portrait.png'],
  ['s48-eric-asks-about-alices-solo-cafe-hour', 'vis-s48-eric-asks-about-alices-solo-cafe-hour-portrait.png'],
  ['s48-group-laughs-camera-free-walk-memory', 'vis-s48-group-laughs-camera-free-walk-memory-portrait.png'],
  ['s48-alice-remembers-nick-film-title', 'vis-s48-alice-remembers-nick-film-title-portrait.png'],
  ['s48-eric-returns-alices-paper-bookmark', 'vis-s48-eric-returns-alices-paper-bookmark-portrait.png'],
  ['s48-alice-shows-shum-photo-to-nick-and-damir', 'vis-s48-alice-shows-shum-photo-to-nick-and-damir-portrait.png'],
  ['s48-alice-invites-friends-to-meet-again', 'vis-s48-alice-invites-friends-to-meet-again-portrait.png'],
  ['s48-third-candid-group-self-timer-photo', 'vis-s48-third-candid-group-self-timer-photo-portrait.png'],
  ['s48-final-breakfast-with-icelandic-cookbook', 'vis-s48-final-breakfast-with-icelandic-cookbook-portrait.png'],
  ['s37-eric-shows-sister-gift-message', 'vis-s37-eric-shows-sister-gift-message-portrait.png'],
  ['s37-alice-eric-invent-a-silly-game-rule', 'vis-s37-alice-eric-invent-a-silly-game-rule-portrait.png'],
  ['s37-alice-eric-discuss-shared-day-expectations', 'vis-s37-alice-eric-discuss-shared-day-expectations-portrait.png'],
  ['s37-eric-asks-when-alice-is-ready', 'vis-s37-eric-asks-when-alice-is-ready-portrait.png'],
  ['s37-friends-laugh-over-missing-hat', 'vis-s37-friends-laugh-over-missing-hat-portrait.png'],
  ['s37-nick-asks-for-more-late-breakfast', 'vis-s37-nick-asks-for-more-late-breakfast-portrait.png'],
  ['s37-alice-eric-early-walk-with-one-thermos', 'vis-s37-alice-eric-early-walk-with-one-thermos-portrait.png'],
  ['s37-alice-eric-enter-separate-guesthouse-rooms', 'vis-s37-alice-eric-enter-separate-guesthouse-rooms-portrait.png'],
  ['s37-alice-reflects-after-honest-conversation', 'vis-s37-alice-reflects-after-honest-conversation-portrait.png'],
  ['s37-eric-explains-weather-log-in-fishing-museum', 'vis-s37-eric-explains-weather-log-in-fishing-museum-portrait.png'],
  ['s54-nick-shows-bookmark-in-bird-book', 'vis-s54-nick-shows-bookmark-in-bird-book-portrait.png'],
  ['s54-nick-recalls-camera-free-coffee', 'vis-s54-nick-recalls-camera-free-coffee-portrait.png'],
  ['s54-group-applauds-at-karaoke-table', 'vis-s54-group-applauds-at-karaoke-table-portrait.png'],
  ['s54-alice-sings-quietly-for-nick', 'vis-s54-alice-sings-quietly-for-nick-portrait.png'],
  ['s54-alice-accepts-nick-invitation-camera-free', 'vis-s54-alice-accepts-nick-invitation-camera-free-portrait.png'],
  ['s54-nick-confesses-on-guesthouse-porch', 'vis-s54-nick-confesses-on-guesthouse-porch-portrait.png'],
  ['s42-group-laughs-together-at-evening-table', 'vis-s42-group-laughs-together-at-evening-table-portrait.png'],
  ['s42-alice-leaves-cafe-after-honest-answer', 'vis-s42-alice-leaves-cafe-after-honest-answer-portrait.png'],
  ['s42-alice-gives-honest-ending-answer', 'vis-s42-alice-gives-honest-ending-answer-portrait.png'],
  ['s42-alice-declines-to-promise-next-meeting', 'vis-s42-alice-declines-to-promise-next-meeting-portrait.png'],
  ['s42-alice-tentatively-plans-meeting', 'vis-s42-alice-tentatively-plans-meeting-portrait.png'],
  ['s42-alice-reflects-before-future-decision', 'vis-s42-alice-reflects-before-future-decision-portrait.png'],
  ['s42-nick-bakery-phone-put-away', 'vis-s42-nick-bakery-phone-put-away-portrait.png'],
  ['s59-alice-saves-inga-repaired-boardwalk-photo', 'vis-s59-alice-saves-inga-repaired-boardwalk-photo-portrait.png'],
  ['s59-group-sings-childhood-tunes', 'vis-s59-group-sings-childhood-tunes-portrait.png'],
  ['s59-group-debates-road-song-with-keys', 'vis-s59-group-debates-road-song-with-keys-portrait.png'],
  ['s59-group-sandwiches-and-napkins-in-van', 'vis-s59-group-sandwiches-and-napkins-in-van-portrait.png'],
  ['s55-horse-postcard-and-sheep-socks-callback', 'vis-s55-horse-postcard-and-sheep-socks-callback-portrait.png'],
  ['s55-damir-whistles-familiar-melody-at-gates', 'vis-s55-damir-whistles-familiar-melody-at-gates-portrait.png'],
  ['s55-group-reunites-at-farm-gates', 'vis-s55-group-reunites-at-farm-gates-portrait.png'],
  ['s55-damir-removes-gloves-and-asks-music', 'vis-s55-damir-removes-gloves-and-asks-music-portrait.png'],
  ['s55-alice-shows-damir-shum-photo', 'vis-s55-alice-shows-damir-shum-photo-portrait.png'],
  ['s55-damir-adjusts-shum-saddle', 'vis-s55-damir-adjusts-shum-saddle-portrait.png'],
  ['s55-alice-damir-water-pause-after-riding', 'vis-s55-alice-damir-water-pause-after-riding-portrait.png'],
  ['s38-alice-nick-respect-recording-boundary', 'vis-s38-alice-nick-respect-recording-boundary-portrait.png'],
  ['s38-alice-nick-ordinary-walk-after-choice', 'vis-s38-alice-nick-ordinary-walk-after-choice-portrait.png'],
  ['s38-alice-nick-exchange-two-used-books', 'vis-s38-alice-nick-exchange-two-used-books-portrait.png'],
  ['s38-alice-nick-coffee-weather-joke', 'vis-s38-alice-nick-coffee-weather-joke-portrait.png'],
  ['s38-nick-posts-glove-alice-keeps-receipt', 'vis-s38-nick-posts-glove-alice-keeps-receipt-portrait.png'],
  ['s38-alice-declines-weekend-promise', 'vis-s38-alice-declines-weekend-promise-portrait.png'],
  ['s38-alice-invites-nick-ordinary-weekend', 'vis-s38-alice-invites-nick-ordinary-weekend-portrait.png'],
  ['s38-alice-reflects-on-ordinary-day', 'vis-s38-alice-reflects-on-ordinary-day-portrait.png'],
  ['s26-damir-lets-alice-enter-first', 'vis-s26-damir-lets-alice-enter-first-portrait.png'],
  ['s26-damir-holds-door-for-hostess', 'vis-s26-damir-holds-door-for-hostess-portrait.png'],
  ['s26-alice-returns-house-eric-stays-car', 'vis-s26-alice-returns-house-eric-stays-car-portrait.png'],
  ['s26-alice-damir-cups-and-separate-rooms', 'vis-s26-alice-damir-cups-and-separate-rooms-portrait.png'],
  ['s26-alice-reflects-on-own-principle', 'vis-s26-alice-reflects-on-own-principle-portrait.png'],
  ['s26-alice-nick-honest-sink-answer', 'vis-s26-alice-nick-honest-sink-answer-portrait.png'],
  ['s26-eric-leaves-first-after-answer', 'vis-s26-eric-leaves-first-after-answer-portrait.png'],
  ['s26-alice-eric-honest-doorframe-answer', 'vis-s26-alice-eric-honest-doorframe-answer-portrait.png'],
  ['s26-alice-crosses-out-opening-line', 'vis-s26-alice-crosses-out-opening-line-portrait.png'],
  ['s09-eric-offers-dry-napkin', 'vis-s09-eric-offers-dry-napkin-portrait.png'],
  ['s09-alice-phone-away-road-to-vik', 'vis-s09-alice-phone-away-road-to-vik-portrait.png'],
  ['s09-alice-writes-editor-draft-in-van', 'vis-s09-alice-writes-editor-draft-in-van-portrait.png'],
  ['s09-alice-records-different-observations', 'vis-s09-alice-records-different-observations-portrait.png'],
  ['s09-boy-recovers-mitten-and-waves', 'vis-s09-boy-recovers-mitten-and-waves-portrait.png'],
  ['s09-alice-pauses-midway-on-stairs', 'vis-s09-alice-pauses-midway-on-stairs-portrait.png'],
  ['s09-mother-ties-child-shoelace', 'vis-s09-mother-ties-child-shoelace-portrait.png'],
  ['s09-group-approaches-wind-shelter', 'vis-s09-group-approaches-wind-shelter-portrait.png'],
  ['s09-nick-jokes-about-failed-view', 'vis-s09-nick-jokes-about-failed-view-portrait.png'],
  ['s09-damir-notices-van-before-tea', 'vis-s09-damir-notices-van-before-tea-portrait.png'],
  ['s38-nick-offers-two-museum-tickets', 'vis-s38-nick-offers-two-museum-tickets-portrait.png'],
  ['s65-alice-midnight-stair-descent', 'vis-s65-alice-midnight-stair-descent-portrait.png'],
  ['s38-nick-addresses-glove-envelope', 'vis-s38-nick-addresses-glove-envelope-portrait.png'],
  ['s38-alice-nick-museum-family-photo', 'vis-s38-alice-nick-museum-family-photo-portrait.png'],
  ['s49-eric-invites-alice-before-dance', 'vis-s49-eric-invites-alice-before-dance-portrait.png'],
  ['s18-alice-takes-second-thermos', 'vis-s18-alice-takes-second-thermos-portrait.png'],
  ['s18-eric-brings-two-thermoses', 'vis-s18-eric-brings-two-thermoses-portrait.png'],
  ['s11-nick-front-seat-and-alice-note', 'vis-s11-nick-front-seat-and-alice-note-portrait.png'],
  ['s11-group-walks-woman-to-bus-stop', 'vis-s11-group-walks-woman-to-bus-stop-portrait.png'],
  ['s65-alice-revises-private-notebook', 'vis-s65-alice-revises-private-notebook-portrait.png'],
  ['s65-damir-kind-word-at-doorway', 'vis-s65-damir-kind-word-at-doorway-portrait.png'],
  ['s61-alice-bun-at-cafe-window', 'vis-s61-alice-bun-at-cafe-window-portrait.png'],
  ['s61-alice-morning-friend-reply', 'vis-s61-alice-morning-friend-reply-portrait.png'],
  ['s61-alice-packs-blue-cup-and-sends-paragraph', 'vis-s61-alice-packs-blue-cup-and-sends-paragraph-portrait.png'],
  ['s61-alice-browses-used-book-shelf', 'vis-s61-alice-browses-used-book-shelf-portrait.png'],
  ['s61-alice-eats-bun-alone-on-bench', 'vis-s61-alice-eats-bun-alone-on-bench-portrait.png'],
  ['s61-alice-messages-group-before-solo-walk', 'vis-s61-alice-messages-group-before-solo-walk-portrait.png'],
  ['s61-alice-pauses-at-guesthouse-choice', 'vis-s61-alice-pauses-at-guesthouse-choice-portrait.png'],
  ['s61-alice-recovers-windblown-edit-page', 'vis-s61-alice-recovers-windblown-edit-page-portrait.png'],
  ['s61-eric-passes-bread-damir-clears-table', 'vis-s61-eric-passes-bread-damir-clears-table-portrait.png'],
  ['s61-alice-rejoins-group-with-cup-parcel', 'vis-s61-alice-rejoins-group-with-cup-parcel-portrait.png'],
  ['s15-shared-file-nick-trims-alice-receipt', 'vis-s15-shared-file-nick-trims-alice-receipt-portrait.png'],
  ['s15-privacy-alice-carries-case-nick-notebook', 'vis-s15-privacy-alice-carries-case-nick-notebook-portrait.png'],
  ['s15-observed-alice-shows-notebook-line', 'vis-s15-observed-alice-shows-notebook-line-portrait.png'],
  ['s15-evening-alice-eric-walk-to-lamp', 'vis-s15-evening-alice-eric-walk-to-lamp-portrait.png'],
  ['s15-evening-alice-eric-bird-field-guide', 'vis-s15-evening-alice-eric-bird-field-guide-portrait.png'],
  ['s15-alice-closes-private-draft-in-van', 'vis-s15-alice-closes-private-draft-in-van-portrait.png'],
  ['s15-van-nick-asks-eric-audio-consent', 'vis-s15-van-nick-asks-eric-audio-consent-portrait.png'],
  ['s15-damir-alice-share-bun-halves-at-van', 'vis-s15-damir-alice-share-bun-halves-at-van-portrait.png'],
  ['s15-nick-chooses-battery-camera-on-rail', 'vis-s15-nick-chooses-battery-camera-on-rail-portrait.png'],
  ['s15-nick-wants-to-walk-before-recording', 'vis-s15-nick-wants-to-walk-before-recording-portrait.png'],
  ['s14-alice-initiates-unplanned-evening-walk', 'vis-s14-alice-initiates-unplanned-evening-walk-portrait.png'],
  ['s14-alice-shows-eric-bird-tracks-photo', 'vis-s14-alice-shows-eric-bird-tracks-photo-portrait.png'],
  ['s14-short-route-listen-to-stream-not-record', 'vis-s14-short-route-listen-to-stream-not-record-portrait.png'],
  ['s14-van-damir-front-nick-headphones-alice-notebook', 'vis-s14-van-damir-front-nick-headphones-alice-notebook-portrait.png'],
  ['s14-group-water-check-at-van', 'vis-s14-group-water-check-at-van-portrait.png'],
  ['s14-nick-shows-sound-notes-at-van', 'vis-s14-nick-shows-sound-notes-at-van-portrait.png'],
  ['s14-skaftafell-sunlight-overlook-chosen-pace', 'vis-s14-skaftafell-sunlight-overlook-chosen-pace-portrait.png'],
  ['s14-group-agrees-return-time-at-bench', 'vis-s14-group-agrees-return-time-at-bench-portrait.png'],
  ['s14-alice-helps-eric-wet-glove-sleeve', 'vis-s14-alice-helps-eric-wet-glove-sleeve-portrait.png'],
  ['s14-eric-wet-glove-humor-before-contact', 'vis-s14-eric-wet-glove-humor-before-contact-portrait.png'],
  ['s13-damir-holds-notebook-page-at-alice-request', 'vis-s13-damir-holds-notebook-page-at-alice-request-portrait.png'],
  ['s13-nick-waves-to-child-camera-capped', 'vis-s13-nick-waves-to-child-camera-capped-portrait.png'],
  ['s13-eric-alice-closes-private-notebook', 'vis-s13-eric-alice-closes-private-notebook-portrait.png'],
  ['s13-return-damir-offers-chocolate', 'vis-s13-return-damir-offers-chocolate-portrait.png'],
  ['s13-return-alice-damir-nick-grocery-sorting', 'vis-s13-return-alice-damir-nick-grocery-sorting-portrait.png'],
  ['s13-skaftafell-eric-checks-return-sign', 'vis-s13-skaftafell-eric-checks-return-sign-portrait.png'],
  ['s13-skaftafell-alice-unsent-draft', 'vis-s13-skaftafell-alice-unsent-draft-portrait.png'],
  ['s13-skaftafell-alice-nick-gravel-sound', 'vis-s13-skaftafell-alice-nick-gravel-sound-portrait.png'],
  ['s13-skaftafell-water-and-sound-coordination', 'vis-s13-skaftafell-water-and-sound-coordination-portrait.png'],
  ['s13-vik-nick-packs-camera-before-trail', 'vis-s13-vik-nick-packs-camera-before-trail-portrait.png'],
  ['s13-vik-group-road-sandwich-breakfast', 'vis-s13-vik-group-road-sandwich-breakfast-portrait.png'],
  ['s10-alice-eric-road-song-unsalted-nuts', 'vis-s10-alice-eric-road-song-unsalted-nuts-portrait.png'],
  ['s10-eric-returns-erased-waterfall-postcard', 'vis-s10-eric-returns-erased-waterfall-postcard-portrait.png'],
  ['s10-alice-eric-waterfall-proof-postcard', 'vis-s10-alice-eric-waterfall-proof-postcard-portrait.png'],
  ['s30-alice-damir-exchange-horse-postcard-sheep-socks', 'vis-s30-alice-damir-exchange-horse-postcard-sheep-socks-portrait.png'],
  ['s30-alice-damir-share-earbuds-new-song', 'vis-s30-alice-damir-share-earbuds-new-song-portrait.png'],
  ['s30-damir-corrects-chocolate-filling', 'vis-s30-damir-corrects-chocolate-filling-portrait.png'],
  ['s30-alice-damir-leave-cafe-no-new-agreement', 'vis-s30-alice-damir-leave-cafe-no-new-agreement-portrait.png'],
  ['s30-alice-damir-lunch-no-premature-promise', 'vis-s30-alice-damir-lunch-no-premature-promise-portrait.png'],
  ['s30-alice-damir-clinic-interview-letter', 'vis-s30-alice-damir-clinic-interview-letter-portrait.png'],
  ['s19-alice-nick-sincere-tea-across-table', 'vis-s19-alice-nick-sincere-tea-across-table-portrait.png'],
  ['s19-alice-keeps-impossible-film-title-note', 'vis-s19-alice-keeps-impossible-film-title-note-portrait.png'],
  ['s19-nick-asks-to-enter-kitchen', 'vis-s19-nick-asks-to-enter-kitchen-portrait.png'],
  ['s19-nick-packs-camera-before-bakery', 'vis-s19-nick-packs-camera-before-bakery-portrait.png'],
  ['s19-alice-nick-choose-cafe-by-bread', 'vis-s19-alice-nick-choose-cafe-by-bread-portrait.png'],
  ['s19-group-breakfast-ordinary-conversation', 'vis-s19-group-breakfast-ordinary-conversation-portrait.png'],
  ['s19-nick-offers-bread-not-recording', 'vis-s19-nick-offers-bread-not-recording-portrait.png'],
  ['s19-alice-nick-joke-unrecorded-film-title', 'vis-s19-alice-nick-joke-unrecorded-film-title-portrait.png'],
  ['s19-alice-shows-private-photo-in-own-hands', 'vis-s19-alice-shows-private-photo-in-own-hands-portrait.png'],
  ['s19-nick-offers-tea-laptop-closed', 'vis-s19-nick-offers-tea-laptop-closed-portrait.png'],
  ['s19-nick-saves-empty-trail-edit', 'vis-s19-nick-saves-empty-trail-edit-portrait.png'],
  ['s19-alice-nick-leave-pool-reflections', 'vis-s19-alice-nick-leave-pool-reflections-portrait.png'],
  ['s19-nick-stops-at-corner-alice-walks-alone', 'vis-s19-nick-stops-at-corner-alice-walks-alone-portrait.png'],
  ['s19-alice-nick-guesthouse-threshold', 'vis-s19-alice-nick-guesthouse-threshold-portrait.png'],
  ['s19-alice-finds-locker-wristband', 'vis-s19-alice-finds-locker-wristband-portrait.png'],
  ['s19-alice-nick-water-no-photo', 'vis-s19-alice-nick-water-no-photo-portrait.png'],
  ['s19-alice-private-reflections-photo', 'vis-s19-alice-private-reflections-photo-portrait.png'],
  ['s19-nick-offers-dance-before-contact', 'vis-s19-nick-offers-dance-before-contact-portrait.png'],
  ['s66-damir-alice-two-clean-mugs', 'vis-s66-damir-alice-two-clean-mugs-portrait.png'],
  ['s66-damir-shows-three-friends-photo', 'vis-s66-damir-shows-three-friends-photo-portrait.png'],
  ['s66-alice-quiet-terrace-alone', 'vis-s66-alice-quiet-terrace-alone-portrait.png'],
  ['s66-alice-joins-doorway-planning', 'vis-s66-alice-joins-doorway-planning-portrait.png'],
  ['s66-alice-clips-hat-scarf-note', 'vis-s66-alice-clips-hat-scarf-note-portrait.png'],
  ['s66-folded-note-under-door', 'vis-s66-folded-note-under-door-portrait.png'],
  ['s66-alice-saves-ace-notebook', 'vis-s66-alice-saves-ace-notebook-portrait.png'],
  ['s66-alice-sugar-nick-yellow-hat', 'vis-s66-alice-sugar-nick-yellow-hat-portrait.png'],
  ['s66-alice-terrace-eric-phone-call', 'vis-s66-alice-terrace-eric-phone-call-portrait.png'],
  ['s66-alice-writes-marina-first-lines', 'vis-s66-alice-writes-marina-first-lines-portrait.png'],
  ['s66-eric-offers-two-wipes', 'vis-s66-eric-offers-two-wipes-portrait.png'],
  ['s66-damir-returns-scarf', 'vis-s66-damir-returns-scarf-portrait.png'],
  ['s07-nick-makes-space-at-stove', 'vis-s07-nick-makes-space-at-stove-portrait.png'],
  ['s07-nick-announces-pasta', 'vis-s07-nick-announces-pasta-portrait.png'],
  ['s07-eric-nick-kitchen-callback', 'vis-s07-eric-nick-kitchen-callback-portrait.png'],
  ['s07-nick-asks-before-camera', 'vis-s07-nick-asks-before-camera-portrait.png'],
  ['s07-alice-eric-group-photo-review', 'vis-s07-alice-eric-group-photo-review-portrait.png'],
  ['s07-nick-cropped-video-consent', 'vis-s07-nick-cropped-video-consent-portrait.png'],
  ['s07-alice-keeps-private-notebook', 'vis-s07-alice-keeps-private-notebook-portrait.png'],
  ['s07-private-photo-exchange-nick', 'vis-s07-private-photo-exchange-nick-portrait.png'],
  ['s07-group-self-timer-photo', 'vis-s07-group-self-timer-photo-portrait.png'],
  ['s07-alice-own-photo-choice', 'vis-s07-alice-own-photo-choice-portrait.png'],
  ['s07-yellow-hat-signal-equipment', 'vis-s07-yellow-hat-signal-equipment-portrait.png'],
  ['s07-nick-yellow-hat-on-hook', 'vis-s07-nick-yellow-hat-on-hook-portrait.png'],
  ['s07-nick-wet-sleeve-footage', 'vis-s07-nick-wet-sleeve-footage-portrait.png'],
  ['s03-alice-damir-silent-green-crossing', 'vis-s03-alice-damir-silent-green-crossing-portrait.png'],
  ['s03-alice-damir-walk-to-pharmacy', 'vis-s03-alice-damir-walk-to-pharmacy-portrait.png'],
  ['s03-group-dinner-ordinary-greeting', 'vis-s03-group-dinner-ordinary-greeting-portrait.png'],
  ['s03-alice-private-message-entry', 'vis-s03-alice-private-message-entry-portrait.png'],
  ['s20-alice-damir-breakfast-chat', 'vis-s20-alice-damir-breakfast-chat-portrait.png'],
  ['s20-damir-corrected-shopping-list', 'vis-s20-damir-corrected-shopping-list-portrait.png'],
  ['s20-alice-independent-bag-lift', 'vis-s20-alice-independent-bag-lift-portrait.png'],
  ['s20-damir-alice-bag-space', 'vis-s20-damir-alice-bag-space-portrait.png'],
  ['s20-damir-apartment-wall-phone', 'vis-s20-damir-apartment-wall-phone-portrait.png'],
  ['s20-damir-fish-postcard', 'vis-s20-damir-fish-postcard-portrait.png'],
  ['s20-damir-alice-grain-choice', 'vis-s20-damir-alice-grain-choice-portrait.png'],
  ['s26-alice-group-decision', 'vis-s26-alice-group-decision-portrait.png'],
  ['s05-bakery-exit-to-van', 'vis-s05-bakery-exit-to-van-portrait.png'],
  ['s05-bakery-bread-order-counter', 'vis-s05-bakery-bread-order-counter-portrait.png'],
  ['s05-bakery-camera-on-floor', 'vis-s05-bakery-camera-on-floor-portrait.png'],
  ['s05-bakery-camera-on-chair', 'vis-s05-bakery-camera-on-chair-portrait.png'],
  ['s04-alice-guesthouse-empty-draft', 'vis-s04-alice-guesthouse-empty-draft-portrait.png'],
  ['s04-guesthouse-doorway-arrival', 'vis-s04-guesthouse-doorway-arrival-portrait.png'],
  ['s04-guesthouse-luggage-unload', 'vis-s04-guesthouse-luggage-unload-portrait.png'],
  ['s04-guesthouse-parking-wait', 'vis-s04-guesthouse-parking-wait-portrait.png'],
  ['s04-eric-alice-windy-car-door', 'vis-s04-eric-alice-windy-car-door-portrait.png'],
  ['s03-damir-alice-separate-walk', 'vis-s03-damir-alice-separate-walk-portrait.png'],
  ['s03-damir-pharmacy-receipt', 'vis-s03-damir-pharmacy-receipt-portrait.png'],
  ['s03-damir-pharmacy-purchases', 'vis-s03-damir-pharmacy-purchases-portrait.png'],
  ['s55-shum-first-step-corrected', 'vis-s55-shum-first-step-corrected-portrait.png'],
  ['s16-guesthouse-daylight-arrival', 'vis-s16-guesthouse-daylight-arrival-portrait.png'],
  ['s16-damir-guesthouse-tea-return', 'vis-s16-damir-guesthouse-tea-return-portrait.png'],
  ['s16-damir-guesthouse-whale-tea', 'vis-s16-damir-guesthouse-whale-tea-portrait.png'],
  ['s16-damir-guesthouse-respectful-space', 'vis-s16-damir-guesthouse-respectful-space-portrait.png'],
  ['s16-damir-guesthouse-quiet-request', 'vis-s16-damir-guesthouse-quiet-request-portrait.png'],
  ['s58-seydisfjordur-evening-conversation', 'vis-s58-seydisfjordur-evening-conversation-portrait.png'],
  ['s58-group-checkout-community-note', 'vis-s58-group-checkout-community-note-portrait.png'],
  ['s58-alice-salt-noticeboard', 'vis-s58-alice-salt-noticeboard-portrait.png'],
  ['s58-nick-parsley-in-basket', 'vis-s58-nick-parsley-in-basket-portrait.png'],
  ['s58-nick-parsley-beard', 'vis-s58-nick-parsley-beard-portrait.png'],
  ['s58-nick-choosing-herbs', 'vis-s58-nick-choosing-herbs-portrait.png'],
  ['s58-eric-bread-memory', 'vis-s58-eric-bread-memory-portrait.png'],
  ['s58-eric-asks-about-bread', 'vis-s58-eric-asks-about-bread-portrait.png'],
  ['s58-damir-crooked-potato', 'vis-s58-damir-crooked-potato-portrait.png'],
  ['s58-damir-sorting-potatoes', 'vis-s58-damir-sorting-potatoes-portrait.png'],
  ['s58-seydisfjordur-group-grocery-shopping', 'vis-s58-seydisfjordur-group-grocery-shopping-portrait.png'],
  ['s58-seydisfjordur-group-grocery-walk', 'vis-s58-seydisfjordur-group-grocery-walk-portrait.png'],
  ['s61-hofn-alice-ceramic-cup', 'vis-s61-hofn-alice-ceramic-cup-portrait.png'],
  ['s61-hofn-ragna-cafe-counter', 'vis-s61-hofn-ragna-cafe-counter-portrait.png'],
  ['s61-hofn-ragna-cafe-conversation', 'vis-s61-hofn-ragna-cafe-conversation-portrait.png'],
  ['s61-hofn-marina-phone-call', 'vis-s61-hofn-marina-phone-call-portrait.png'],
  ['s14-skaftafell-chosen-walking-pace', 'vis-s14-skaftafell-chosen-walking-pace-portrait.png'],
  ['s66-terrace-alice-accepted-tea', 'vis-s66-terrace-alice-accepted-tea-portrait.png'],
  ['s66-hveragerdi-alice-first-paragraph', 'vis-s66-hveragerdi-alice-first-paragraph-portrait.png'],
  ['s13-skaftafell-damir-paper-map', 'vis-s13-skaftafell-damir-paper-map-portrait.png'],
  ['s13-skaftafell-trail-coordination', 'vis-s13-skaftafell-trail-coordination-portrait.png'],
  ['s13-skaftafell-notebook-remembered-voices', 'vis-s13-skaftafell-notebook-remembered-voices-portrait.png'],
  ['s19-hofn-nick-playful-street-dance', 'vis-s19-hofn-nick-playful-street-dance-portrait.png'],
  ['s19-hofn-nick-consensual-hug', 'vis-s19-hofn-nick-consensual-hug-portrait.png'],
  ['s19-hofn-nick-consensual-kiss', 'vis-s19-hofn-nick-consensual-kiss-portrait.png'],
  ['s19-hofn-street-neutral-conversation', 'vis-s19-hofn-street-neutral-conversation-portrait.png'],
  ['s08-roadside-group-recording-review', 'vis-s08-roadside-group-recording-review-portrait.png'],
  ['s08-roadside-nick-spinning-top', 'vis-s08-roadside-nick-spinning-top-portrait.png'],
  ['s08-roadside-nick-tripod-interview', 'vis-s08-roadside-nick-tripod-interview-portrait.png'],
  ['s08-corridor-interview-invitation', 'vis-s08-corridor-interview-invitation-portrait.png'],
  ['s08-guesthouse-staircase-conversation', 'vis-s08-guesthouse-staircase-conversation-portrait.png'],
  ['s12-vik-street-draft-conversation', 'vis-s12-vik-street-draft-conversation-portrait.png'],
  ['s12-vik-stationery-notebook', 'vis-s12-vik-stationery-notebook-portrait.png'],
  ['s12-vik-guesthouse-towel-game', 'vis-s12-vik-guesthouse-towel-game-portrait.png'],
  ['s09-skogafoss-found-mitten', 'vis-s09-skogafoss-found-mitten-portrait.png'],
  ['s09-skogafoss-damir-tea', 'vis-s09-skogafoss-damir-tea-portrait.png'],
  ['s09-skogafoss-nick-missed-frame', 'vis-s09-skogafoss-nick-missed-frame-portrait.png'],
  ['s09-skogafoss-eric-remembered-road', 'vis-s09-skogafoss-eric-remembered-road-portrait.png'],
  ['s09-skogafoss-shelter-conversation', 'vis-s09-skogafoss-shelter-conversation-portrait.png'],
  ['s09-van-morning-conversation', 'vis-s09-van-morning-conversation-portrait.png'],
  ['s26-damir-entrance-conversation', 'vis-s26-damir-entrance-conversation-portrait.png'],
  ['s26-nick-steps-conversation', 'vis-s26-nick-steps-conversation-portrait.png'],
  ['s26-eric-car-conversation', 'vis-s26-eric-car-conversation-portrait.png'],
  ['s65-corridor-improvised-dinner', 'vis-s65-corridor-improvised-dinner-portrait.png'],
  ['s65-first-grocery-shop', 'vis-s65-first-grocery-shop-portrait.png'],
  ['s65-guesthouse-locked-kitchen', 'vis-s65-guesthouse-locked-kitchen-portrait.png'],
  ['s03-damir-city-crossing', 'vis-s03-damir-city-crossing-portrait.png'],
  ['s19-pool-lobby-reflections', 'vis-s19-pool-lobby-reflections-portrait.png'],
  ['s13-trail-team-discussion', 'vis-s13-trail-team-discussion-portrait.png'],
  ['s08-roadside-object-interviews', 'vis-s08-roadside-object-interviews-portrait.png'],
  ['s66-nick-terrace-tea-offer', 'vis-s66-nick-terrace-tea-offer-portrait.png'],
  ['s06-eric-alice-before-touch', 'vis-s06-eric-alice-before-touch-portrait.png'],
  ['s04-guesthouse-group-playback', 'vis-s04-guesthouse-group-playback-portrait.png'],
  ['s65-midnight-eric-alice', 'vis-s65-midnight-eric-alice-portrait.png'],
  ['s05-bakery-order-wait', 'vis-s05-bakery-order-wait-portrait.png'],
  ['s08-corridor-nick-missing-boot', 'vis-s08-corridor-nick-missing-boot-portrait.png'],
  ['s06-trailhead-thermos', 'vis-s06-trailhead-thermos-portrait.png'],
  ['s53-akureyri-pool-tea', 'vis-s53-akureyri-pool-tea-portrait.png'],
  ['s33-nick-hotel-confrontation', 'vis-s33-nick-hotel-confrontation-portrait.png'],
  ['s03-damir-waterfront-talk', 'vis-s03-damir-waterfront-talk-portrait.png'],
  ['s66-greenhouse-team', 'vis-s66-greenhouse-team-portrait.png'],
  ['s19-hofn-pool-camera-free', 'vis-s19-hofn-pool-camera-free-portrait.png'],
  ['s66-terrace-eric-talk', 'vis-s66-terrace-eric-talk-portrait.png'],
  ['s15-lagoon-nick-talk', 'vis-s15-lagoon-nick-talk-portrait.png'],
  ['s05-bakery-pastries', 'vis-s05-bakery-pastries-portrait.png'],
  ['s06-hveragerdi-eric-alice', 'vis-s06-hveragerdi-eric-alice-portrait.png'],
  ['s08-guesthouse-strap', 'vis-s08-guesthouse-strap-portrait.png'],
  ['s16-kitchen-soup', 'vis-s16-kitchen-soup-portrait.png'],
  ['s17-hofn-guesthouse', 'vis-s17-hofn-guesthouse-portrait.png'],
  ['s20-hofn-damir-kitchen', 'vis-s20-hofn-damir-kitchen-portrait.png'],
  ['s21-alice-hofn-room', 'vis-s21-alice-hofn-room-portrait.png'],
  ['s10-vik-road-song', 'vis-s10-vik-road-song-portrait.png'],
  ['s12-vik-cafe-damir', 'vis-s12-vik-cafe-damir-portrait.png'],
  ['s13-skaftafell-travelers', 'vis-s13-skaftafell-travelers-portrait.png'],
  ['s14-skaftafell-pace', 'vis-s14-skaftafell-pace-portrait.png'],
  ['s18-hofn-dance-lights', 'vis-s18-hofn-dance-lights-portrait.png'],
  ['s28-hverfjall-hood', 'vis-s28-hverfjall-hood-portrait.png'],
  ['s29-nick-playback', 'vis-s29-nick-playback-portrait.png'],
  ['s31-alice-independent-evening', 'vis-s31-alice-independent-evening-portrait.png'],
  ['s32-eric-calendar-crossroads', 'vis-s32-eric-calendar-crossroads-portrait.png'],
  ['s34-cancelled-evening', 'vis-s34-cancelled-evening-portrait.png'],
  ['s37-eric-alice-cafe', 'vis-s37-eric-alice-cafe-portrait.png'],
  ['s44-eric-epilogue-month-later', 'vis-s44-eric-epilogue-month-later-portrait.png'],
  ['s45-nick-home-epilogue-month-later', 'vis-s45-nick-home-epilogue-month-later-portrait.png'],
  ['s46-damir-epilogue-month-later', 'vis-s46-damir-epilogue-month-later-portrait.png'],
  ['s47-alice-home-epilogue-month-later', 'vis-s47-alice-home-epilogue-month-later-portrait.png'],
  ['s49-reykjahlid-window-dance', 'vis-s49-reykjahlid-window-dance-portrait.png'],
  ['s52-glove-found', 'vis-s52-glove-found-portrait.png'],
  ['s56-cafe-musicians', 'vis-s56-cafe-musicians-portrait.png'],
  ['s62-alice-bookstore-choice-corrected', 'vis-s62-alice-bookstore-choice-portrait.png'],
  ['s63-alice-solo-concert', 'vis-s63-alice-solo-concert-portrait.png'],
  ['s16-guesthouse-help', 'vis-s16-guesthouse-help-portrait.png'],
  ['s24-nick-pier-consent', 'vis-s24-nick-pier-consent-portrait.png'],
  ['s25-damir-clarity-talk', 'vis-s25-damir-clarity-talk-portrait.png'],
  ['damir-coffee-cg', 'vis-s03-damir-portrait-v2.png'],
  ['s07-kitchen-pasta', 'vis-s07-kitchen-pasta-portrait.png'],
  ['s07-kitchen-cards', 'vis-s07-kitchen-cards-portrait.png'],
  ['s26-eric-choice', 'vis-s26-eric-choice-portrait.png'],
  ['s26-nick-choice', 'vis-s26-nick-choice-portrait.png'],
  ['s26-damir-choice', 'vis-s26-alice-choice-portrait.png'],
  ['s26-alice-choice', 'vis-s26-damir-choice-portrait.png'],
  ['s38-alice-nick-ordinary-day', 'vis-s38-alice-nick-ordinary-day-portrait-v2.png'],
  ['s39-alice-damir-cafe', 'vis-s39-alice-damir-cafe-portrait-v2.png'],
  ['s39-alice-damir-cafe-walk', 'vis-s39-alice-damir-cafe-walk-portrait.png'],
]);

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (pathname === '/favicon.ico') { response.writeHead(204); response.end(); return; }
    const filename = resolve(gameRoot, `.${pathname === '/' ? '/index.html' : pathname}`);
    const inside = relative(gameRoot, filename);
    if (inside.startsWith(`..${sep}`) || inside === '..' || inside.startsWith(sep)) {
      response.writeHead(403); response.end(); return;
    }
    const info = await stat(filename);
    if (!info.isFile()) { response.writeHead(404); response.end(); return; }
    const data = await readFile(filename);
    response.writeHead(200, { 'Content-Type': `${types.get(extname(filename)) || 'application/octet-stream'}; charset=utf-8` });
    response.end(data);
  } catch {
    response.writeHead(404); response.end();
  }
});

async function waitForBeatChange(page, previous) {
  await page.waitForFunction(before => {
    const now = document.querySelector('.ludory-narrative__panel')?.dataset.beatId;
    return now && now !== before;
  }, previous, { timeout: 5000 });
}

async function currentReaderStep(page) {
  return page.locator('.ludory-narrative__panel').evaluate(panel =>
    `${panel.dataset.beatId}:${panel.dataset.readerPage || 1}`);
}

async function waitForReaderStepChange(page, previous) {
  await page.waitForFunction(before => {
    const panel = document.querySelector('.ludory-narrative__panel');
    return panel && `${panel.dataset.beatId}:${panel.dataset.readerPage || 1}` !== before;
  }, previous, { timeout: 5000 });
}

async function advanceToSeatChoice(page) {
  await advanceToBeat(page, 's01-seat-choice');
}

// Follow the actual authored graph. A target-specific override is required for
// branch coverage; all other free choices take their first authored option.
async function advanceToBeat(page, targetBeatId, choiceOverrides = new Map()) {
  // Route setup remains a real rendered-browser journey with real native game
  // action buttons. Batch the steps *inside Chromium* so 2,000 dialogue beats
  // don't require 5-6 remote Playwright operations apiece. Keep separate
  // screenshot / decode / user gesture checks at actual QA targets.
  const restoredChoices = [
    's01-c90-choice', 's01-c91-choice', 's02-c90-choice', 's02-c91-choice',
    's65-c90-choice', 's65-c91-choice', 's03-c90-choice', 's03-c91-choice',
    's04-c90-choice', 's04-c91-choice', 's05-c90-choice', 's05-c91-choice',
    's06-c90-choice', 's06-c91-choice', 's07-c90-choice', 's07-c91-choice',
    's08-c90-choice', 's08-c91-choice', 's66-c90-choice', 's66-c91-choice',
    's09-c90-choice', 's09-c91-choice',
    's10-c90-choice', 's10-c91-choice', 's11-c90-choice', 's11-c91-choice',
    's12-c90-choice', 's12-c91-choice', 's13-c90-choice', 's13-c91-choice',
    's14-c90-choice', 's14-c91-choice', 's15-c90-choice', 's15-c91-choice',
    's16-c90-choice', 's16-c91-choice', 's17-c90-choice', 's17-c91-choice',
    's18-c90-choice', 's18-c91-choice', 's19-c90-choice', 's19-c91-choice',
    's20-c90-choice', 's20-c91-choice', 's21-c90-choice', 's21-c91-choice',
    's61-c90-choice', 's61-c91-choice',
    's22-c90-choice', 's22-c91-choice', 's23-c90-choice', 's23-c91-choice',
    's24-c90-choice', 's24-c91-choice', 's25-c90-choice', 's25-c91-choice',
    's58-c90-choice', 's58-c91-choice', 's26-c90-choice', 's26-c91-choice', 's27-c90-choice',
    's59-c90-choice', 's28-c90-choice', 's49-c90-choice', 's29-c90-choice', 's52-c90-choice', 's30-c90-choice', 's55-c90-choice', 's31-c90-choice', 's62-c90-choice',
    's32-c90-choice', 's50-c90-choice', 's33-c90-choice', 's53-c90-choice', 's34-c90-choice', 's56-c90-choice', 's35-c90-choice', 's63-c90-choice',
    's36-c90-choice', 's37-c90-choice', 's51-c90-choice', 's38-c90-choice', 's54-c90-choice', 's39-c90-choice', 's57-c90-choice', 's40-c90-choice', 's64-c90-choice', 's60-c90-choice',
    's41-c90-choice', 's42-c90-choice', 's43-c90-choice', 's44-c90-choice', 's45-c90-choice', 's46-c90-choice', 's47-c90-choice', 's48-c90-choice',
  ];
  const settings = {
    targetBeatId,
    overrides: Object.fromEntries(choiceOverrides),
    restoredChoices,
  };
  // Bound every batch to prevent infinite in-page loops and preserve progress.
  for (let batch = 0; batch < 10; batch++) {
    const result = await page.evaluate(async ({ targetBeatId, overrides, restoredChoices }) => {
      const important = new Set(restoredChoices);
      const panel = () => document.querySelector('.ludory-narrative__panel');
      const step = () => panel()?.dataset.beatId;
      const changed = (before, button) => new Promise((resolve, reject) => {
        const root = document.querySelector('#game');
        if (!root) return reject(new Error('Missing native game mount'));
        let done = false;
        let timer;
        const finish = error => {
          if (done) return;
          done = true;
          observer.disconnect();
          clearTimeout(timer);
          if (error) reject(error);
          else resolve();
        };
        const check = () => { if (step() && step() !== before) finish(); };
        const observer = new MutationObserver(check);
        observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-beat-id'] });
        timer = setTimeout(() => finish(new Error('Native UI stalled at ' + before)), 5000);
        try {
          button.click();
          check();
        } catch (error) { finish(error); }
      });
      for (let offset = 0; offset < 250; offset++) {
        const beatId = step();
        if (beatId === targetBeatId) return { reached: true, steps: offset, current: beatId };
        if (!beatId) throw new Error('Native narrative beat missing on route to ' + targetBeatId);
        const next = document.querySelectorAll('button[data-action^="narrative:next:"]');
        if (next.length === 1) {
          await changed(beatId, next[0]);
          continue;
        }
        const choices = [...document.querySelectorAll('button[data-action^="narrative:choose:' + beatId + ':"]')];
        if (!choices.length) throw new Error('No native action at ' + beatId + ', target ' + targetBeatId);
        if (important.has(beatId)) {
          if (choices.length !== 2 ||
              choices.some(button => button.disabled || !button.getClientRects().length)) {
            throw new Error('Original player choice not visible/enabled at ' + beatId);
          }
        }
        const override = overrides[beatId];
        const choice = Number.isInteger(override) ? choices[override] :
          typeof override === 'string'
            ? choices.find(button => button.dataset.action === 'narrative:choose:' + beatId + ':' + override)
            : choices[0];
        if (!choice || choice.disabled) {
          throw new Error('Invalid/disabled authored choice ' + beatId + ' ' + String(override));
        }
        await changed(beatId, choice);
      }
      return { reached: false, steps: 250, current: step() };
    }, settings);
    if (result.reached) return;
    console.log(`M4_BROWSER_ROUTE_PROGRESS: target=${targetBeatId} step=${(batch + 1) * 250} current=${result.current}`);
  }
  assert.fail(`Narrative did not reach ${targetBeatId} within 2500 native actions`);
}

async function assertPilotCue(page, beatId, variantId, label, expectedMediaId = null) {
  const current = await page.locator('.ludory-narrative__panel').getAttribute('data-beat-id');
  assert.equal(current, beatId, `${label}: unexpected beat`);
  assert.equal(await page.locator('.ludory-narrative__panel h2')
    .filter({ hasText: /^s\d{2}-/ }).count(), 0, `${label}: raw scene ID visible as heading`);
  const stage = page.locator('.ludory-narrative__stage');
  assert.equal(await stage.getAttribute('data-variant-id'), variantId, `${label}: wrong visual mapping`);
  if (expectedMediaId === null) {
    assert.ok((await stage.getAttribute('data-neutral'))?.length, `${label}: unadmitted art lacks neutral reason`);
    assert.equal(await stage.locator('img').count(), 0, `${label}: unadmitted media rendered`);
  } else {
    assert.equal(await stage.getAttribute('data-neutral'), null, `${label}: admitted art must not be neutral`);
    const images = stage.locator('img');
    assert.equal(await images.count(), 1, `${label}: exactly one admitted art layer expected`);
    const image = images.first();
    const files = {
      's01-airport-arrivals': 'vis-s01-airport-arrivals.webp',
      's04-mitten-left-on-post': 'vis-s04-mitten-left-on-post.png',
      's04-return-van-nick-wakes': 'vis-s04-return-van-nick-wakes.png',
      's04-alice-damir-understood-silence': 'vis-s04-alice-damir-understood-silence.png',

      's04-alice-nick-water-path': 'vis-s04-alice-nick-water-path.png',
      's04-nick-shows-mitten-frame': 'vis-s04-nick-shows-mitten-frame.png',
      's04-damir-alice-walk-conversation': 'vis-s04-damir-alice-walk-conversation.png',
      's04-four-friends-chocolate-bench': 'vis-s04-four-friends-chocolate-bench.png',

      's04-nick-holds-lost-mitten': 'vis-s04-nick-holds-lost-mitten.png',
      's04-alice-eric-overheard-question': 'vis-s04-alice-eric-overheard-question.png',

      's04-four-friends-windy-trail': 'vis-s04-four-friends-windy-trail.png',
      's04-group-discovers-red-mitten': 'vis-s04-group-discovers-red-mitten.png',
      's04-return-van-quiet-conversation': 'vis-s04-return-van-quiet-conversation.png',

      's65-group-cleans-unlocked-kitchen': 'vis-s65-group-cleans-unlocked-kitchen.png',

      's65-alice-photographs-sign': 'vis-s65-alice-photographs-sign.png',

      's65-eric-bun-before-sharing': 'vis-s65-eric-bun-before-sharing.png',

      's65-damir-arrives-with-nuts': 'vis-s65-damir-arrives-with-nuts.png',

      's65-nick-accidental-frame-consent': 'vis-s65-nick-accidental-frame-consent.png',

      's04-alice-reviews-consented-clip': 'vis-s04-alice-reviews-consented-clip.png',
      's04-four-friends-timer-photo': 'vis-s04-four-friends-timer-photo.png',

      's65-barefoot-nick-enters': 'vis-s65-barefoot-nick-enters.png',

      's65-alice-eric-private-pause': 'vis-s65-alice-eric-private-pause.png',

      's65-midnight-four-friends-laugh': 'vis-s65-midnight-four-friends-laugh.png',

      's65-nick-asks-photo-permission': 'vis-s65-nick-asks-photo-permission.png',

      's04-nick-asks-camera-consent': 'vis-s04-nick-asks-camera-consent.png',

      's04-damir-hat-joke': 'vis-s04-damir-hat-joke.png',
      's04-nick-camera-away': 'vis-s04-nick-camera-away.png',

      's02-alice-route-map-in-van': 'vis-s02-alice-route-map-in-van.png',

      's03-alice-editor-morning-call': 'vis-s03-alice-editor-morning-call.png',
      's03-alice-career-notebook': 'vis-s03-alice-career-notebook.png',

      's02-cafe-alice-damir-respects-boundaries': 'vis-s02-cafe-alice-damir-respects-boundaries.png',

      's02-cafe-eric-map-and-alice-notes': 'vis-s02-cafe-eric-map-and-alice-notes.png',

      's02-eric-damir-van-conversation': 'vis-s02-eric-damir-van-conversation.png',

      's02-cafe-damir-tension': 'vis-s02-cafe-damir-tension.png',

      's02-group-interview-at-cafe': 'vis-s02-group-interview-at-cafe.png',

      's02-alice-calls-editor-at-cafe': 'vis-s02-alice-calls-editor-at-cafe.png',

      's02-damir-appointment-in-van': 'vis-s02-damir-appointment-in-van.png',

      's02-eric-nick-radio-dialogue': 'vis-s02-eric-nick-radio-dialogue.png',

      's01-alice-carousel-phone': 'vis-s01-alice-carousel-phone.png',
      's01-alice-nick-first-meeting': 'vis-s01-alice-nick-first-meeting.png',
      's01-alice-nick-suitcase-off-belt': 'vis-s01-alice-nick-suitcase-off-belt.png',
      's01-alice-eric-nick-arrival': 'vis-s01-alice-eric-nick-arrival.png',
      's01-four-friends-damir-coffee-reunion': 'vis-s01-four-friends-damir-coffee-reunion.png',
      's01-alice-eric-front-seat': 'vis-s01-alice-eric-front-seat.png',
      's01-alice-nick-back-seat': 'vis-s01-alice-nick-back-seat.png',
      's01-alice-damir-back-seat': 'vis-s01-alice-damir-back-seat.png',

      's01-road-trip-van-interior': 'vis-s01-road-trip-van-interior.webp',
      's04-thingvellir-trail': 'vis-s04-thingvellir-trail.webp',
      's45-alice-nick-consensual-forehead-touch-after-kiss': 'vis-s45-alice-nick-consensual-forehead-touch-after-kiss.png',
      's31-alice-asks-host-and-saves-bakery-address': 'vis-s31-alice-asks-host-and-saves-bakery-address.png',
      's17-alice-considers-four-coats-in-hofn-hall': 'vis-s17-alice-considers-four-coats-in-hofn-hall.png',
      's02-nick-shares-half-bun-as-group-leaves-cafe': 'vis-s02-nick-shares-half-bun-as-group-leaves-cafe.png',
      's51-alice-reflects-before-return-to-reykjavik': 'vis-s51-alice-reflects-before-return-to-reykjavik.png',
      's51-alice-finds-handdrawn-honest-card-agreement': 'vis-s51-alice-finds-handdrawn-honest-card-agreement.png',
      's35-alice-receives-editor-new-angle-message': 'vis-s35-alice-receives-editor-new-angle-message.png',
      's35-alice-reads-problematic-editorial-draft-in-cafe': 'vis-s35-alice-reads-problematic-editorial-draft-in-cafe.png',
      's08-alice-damir-laugh-with-two-coffee-mugs-by-window': 'vis-s08-alice-damir-laugh-with-two-coffee-mugs-by-window.png',
      's08-alice-looks-back-damir-closes-overfull-backpack': 'vis-s08-alice-looks-back-damir-closes-overfull-backpack.png',
      's08-alice-returns-to-private-notebook-two-observations': 'vis-s08-alice-returns-to-private-notebook-two-observations.png',
      's40-alice-smiles-at-friends-walk-coffee-reply': 'vis-s40-alice-smiles-at-friends-walk-coffee-reply.png',
      's40-alice-notes-band-name-for-herself': 'vis-s40-alice-notes-band-name-for-herself.png',
      's40-alice-smiles-and-closes-laptop-after-writing': 'vis-s40-alice-smiles-and-closes-laptop-after-writing.png',
      's64-nick-passes-hostess-note-alice-keeps-her-book': 'vis-s64-nick-passes-hostess-note-alice-keeps-her-book.png',
      's64-alice-marks-week-without-travel-on-trail': 'vis-s64-alice-marks-week-without-travel-on-trail.png',
      's64-alice-rereads-proposal-at-guesthouse-before-send': 'vis-s64-alice-rereads-proposal-at-guesthouse-before-send.png',
      's52-nick-sees-small-empty-photo-frame-silent-film-callback': 'vis-s52-nick-sees-small-empty-photo-frame-silent-film-callback.png',
      's52-alice-recognizes-similar-puffin-postcard-callback': 'vis-s52-alice-recognizes-similar-puffin-postcard-callback.png',
      's52-cafe-owner-offers-unrelated-small-child-mitten': 'vis-s52-cafe-owner-offers-unrelated-small-child-mitten.png',
      's29-alice-films-nick-unposed-face-in-wind': 'vis-s29-alice-films-nick-unposed-face-in-wind.png',
      's29-alice-picks-absurd-puffin-postcard-nick-matches-stamp': 'vis-s29-alice-picks-absurd-puffin-postcard-nick-matches-stamp.png',
      's29-nick-offers-alice-usb-card-reader-at-van': 'vis-s29-nick-offers-alice-usb-card-reader-at-van.png',
      's29-alice-speaks-to-nick-with-camera-on-bench': 'vis-s29-alice-speaks-to-nick-with-camera-on-bench.png',
      's22-alice-quiet-road-request-after-dinner-memory': 'vis-s22-alice-quiet-road-request-after-dinner-memory.png',
      's22-alice-eric-evening-seydisfjordur-fishing-harbor-walk': 'vis-s22-alice-eric-evening-seydisfjordur-fishing-harbor-walk.png',
      's22-nick-records-consented-luggage-unload-at-seydisfjordur': 'vis-s22-nick-records-consented-luggage-unload-at-seydisfjordur.png',
      's24-alice-confirms-smokehouse-question-on-walk-home': 'vis-s24-alice-confirms-smokehouse-question-on-walk-home.png',
      's24-nick-invites-camera-free-evening-without-answer-now': 'vis-s24-nick-invites-camera-free-evening-without-answer-now.png',
      's24-nick-brief-hand-assistance-off-low-pier-planks': 'vis-s24-nick-brief-hand-assistance-off-low-pier-planks.png',
      's63-alice-notes-next-music-venue-from-local-woman': 'vis-s63-alice-notes-next-music-venue-from-local-woman.png',
      's63-alice-keeps-concert-ticket-in-book-private-note': 'vis-s63-alice-keeps-concert-ticket-in-book-private-note.png',
      's63-alice-sets-alarm-after-group-departure-message': 'vis-s63-alice-sets-alarm-after-group-departure-message.png',
      's63-nick-smiles-alice-returns-concert-with-tea': 'vis-s63-nick-smiles-alice-returns-concert-with-tea.png',
      's63-violinist-writes-melody-on-alice-ticket': 'vis-s63-violinist-writes-melody-on-alice-ticket.png',
      's50-eric-signs-postcard-for-sister-with-wooden-bird': 'vis-s50-eric-signs-postcard-for-sister-with-wooden-bird.png',
      's50-eric-recalls-sister-changing-game-rules': 'vis-s50-eric-recalls-sister-changing-game-rules.png',
      's50-eric-keeps-paper-bird-motif-bookmark': 'vis-s50-eric-keeps-paper-bird-motif-bookmark.png',
      's50-alice-writes-private-line-on-postcard': 'vis-s50-alice-writes-private-line-on-postcard.png',
      's50-eric-shows-childhood-potato-flatbread-recipe': 'vis-s50-eric-shows-childhood-potato-flatbread-recipe.png',
      's49-eric-invites-alice-to-window-seat-quiet-callback': 'vis-s49-eric-invites-alice-to-window-seat-quiet-callback.png',
      's49-alice-initiates-dance-familiar-melody-callback': 'vis-s49-alice-initiates-dance-familiar-melody-callback.png',
      's49-eric-returns-alices-scarf-at-stairs-goodnight': 'vis-s49-eric-returns-alices-scarf-at-stairs-goodnight.png',
      's49-alice-eric-cold-lakeshore-single-lamp-reflection': 'vis-s49-alice-eric-cold-lakeshore-single-lamp-reflection.png',
      's41-alice-reflects-on-facts-before-editor-call': 'vis-s41-alice-reflects-on-facts-before-editor-call.png',
      's41-alice-solo-hot-chocolate-without-editor-messages': 'vis-s41-alice-solo-hot-chocolate-without-editor-messages.png',
      's41-four-friends-camera-free-waterfront-walk': 'vis-s41-four-friends-camera-free-waterfront-walk.png',
      's41-four-friends-arrive-reykjavik-luggage-thermos': 'vis-s41-four-friends-arrive-reykjavik-luggage-thermos.png',
      's33-alice-takes-time-before-group-dinner': 'vis-s33-alice-takes-time-before-group-dinner.png',
      's33-alice-nick-silent-shared-van-after-deletion': 'vis-s33-alice-nick-silent-shared-van-after-deletion.png',
      's33-alice-reads-closed-access-confirmation-on-own-time': 'vis-s33-alice-reads-closed-access-confirmation-on-own-time.png',
      's33-nick-closes-laptop-before-rework': 'vis-s33-nick-closes-laptop-before-rework.png',
      's33-alice-nick-review-earlier-edit-and-set-limits': 'vis-s33-alice-nick-review-earlier-edit-and-set-limits.png',
      's32-alice-notes-time-place-and-cooled-bun-only': 'vis-s32-alice-notes-time-place-and-cooled-bun-only.png',
      's32-eric-leaves-forgotten-scarf-by-closed-door': 'vis-s32-eric-leaves-forgotten-scarf-by-closed-door.png',
      's32-alice-honest-ending-no-shared-winter-promise': 'vis-s32-alice-honest-ending-no-shared-winter-promise.png',
      's32-eric-gives-alice-bun-bag-without-pressure': 'vis-s32-eric-gives-alice-bun-bag-without-pressure.png',
      's32-alice-asks-time-apart-eric-listens': 'vis-s32-alice-asks-time-apart-eric-listens.png',
      's23-alice-saves-draft-and-sets-tomorrow-reminder': 'vis-s23-alice-saves-draft-and-sets-tomorrow-reminder.png',
      's23-alice-closes-laptop-after-marina-reply': 'vis-s23-alice-closes-laptop-after-marina-reply.png',
      's23-alice-confirms-tomorrow-smokehouse-visit-by-phone': 'vis-s23-alice-confirms-tomorrow-smokehouse-visit-by-phone.png',
      's23-group-returns-to-van-bread-four-cups-gull-joke': 'vis-s23-group-returns-to-van-bread-four-cups-gull-joke.png',
      's43-alice-walks-city-alone-with-phone-off': 'vis-s43-alice-walks-city-alone-with-phone-off.png',
      's43-alice-tells-acquaintance-about-road-and-pauses': 'vis-s43-alice-tells-acquaintance-about-road-and-pauses.png',
      's43-alice-independent-evening-before-choice': 'vis-s43-alice-independent-evening-before-choice.png',
      's43-group-dinner-empty-harbor-frame-and-tea': 'vis-s43-group-dinner-empty-harbor-frame-and-tea.png',
      's43-alice-reviews-and-finishes-editorial-letter': 'vis-s43-alice-reviews-and-finishes-editorial-letter.png',
      's43-alice-chooses-modern-city-book-in-bookstore': 'vis-s43-alice-chooses-modern-city-book-in-bookstore.png',
      's34-alice-rewrites-article-on-floor-beside-suitcase': 'vis-s34-alice-rewrites-article-on-floor-beside-suitcase.png',
      's34-closed-route-group-discusses-tomorrow-opposite-sides': 'vis-s34-closed-route-group-discusses-tomorrow-opposite-sides.png',
      's34-damir-leaves-toward-stairs-alice-chosen-pause': 'vis-s34-damir-leaves-toward-stairs-alice-chosen-pause.png',
      's34-alice-walks-alone-with-coffee-phone-pocket': 'vis-s34-alice-walks-alone-with-coffee-phone-pocket.png',
      's34-damir-shares-clinic-date-and-own-decision': 'vis-s34-damir-shares-clinic-date-and-own-decision.png',
      's34-alice-reads-marina-morning-letter-uneasy': 'vis-s34-alice-reads-marina-morning-letter-uneasy.png',
      's12-alice-damir-chosen-ten-minute-hot-chocolate': 'vis-s12-alice-damir-chosen-ten-minute-hot-chocolate.png',
      's12-alice-walks-back-to-guesthouse-alone': 'vis-s12-alice-walks-back-to-guesthouse-alone.png',
      's12-damir-holds-cafe-door-alice-zips-jacket': 'vis-s12-damir-holds-cafe-door-alice-zips-jacket.png',
      's12-alice-notes-bus-route-after-damir-points': 'vis-s12-alice-notes-bus-route-after-damir-points.png',
      's12-alice-writes-promised-action-in-notebook-alone': 'vis-s12-alice-writes-promised-action-in-notebook-alone.png',
      's12-nick-places-folded-towels-and-hostess-thanks': 'vis-s12-nick-places-folded-towels-and-hostess-thanks.png',
      's12-alice-damir-yield-at-shared-corridor-basin': 'vis-s12-alice-damir-yield-at-shared-corridor-basin.png',
      's25-eric-shows-alice-two-course-testing-messages': 'vis-s25-eric-shows-alice-two-course-testing-messages.png',
      's25-alice-returns-eric-course-page-with-two-questions': 'vis-s25-alice-returns-eric-course-page-with-two-questions.png',
      's25-nick-shows-alice-producer-reply-with-damir': 'vis-s25-nick-shows-alice-producer-reply-with-damir.png',
      's25-alice-records-hostess-after-permission-at-smokehouse': 'vis-s25-alice-records-hostess-after-permission-at-smokehouse.png',
      's25-damir-holds-door-as-alice-reaches-for-jacket': 'vis-s25-damir-holds-door-as-alice-reaches-for-jacket.png',
      's25-three-friends-offer-alice-independent-trip': 'vis-s25-three-friends-offer-alice-independent-trip.png',
      's56-group-listens-to-music-on-paused-route': 'vis-s56-group-listens-to-music-on-paused-route.png',
      's56-alice-damir-laugh-about-new-chorus': 'vis-s56-alice-damir-laugh-about-new-chorus.png',
      's56-damir-points-out-cafe-for-future-food-stop': 'vis-s56-damir-points-out-cafe-for-future-food-stop.png',
      's56-alice-damir-pause-at-hotel-door-without-promises': 'vis-s56-alice-damir-pause-at-hotel-door-without-promises.png',
      's56-damir-wet-sleeve-drips-near-alices-boot': 'vis-s56-damir-wet-sleeve-drips-near-alices-boot.png',
      's56-alice-keeps-new-evening-without-promises': 'vis-s56-alice-keeps-new-evening-without-promises.png',
      's56-alice-chooses-slow-dance-with-damir': 'vis-s56-alice-chooses-slow-dance-with-damir.png',
      's36-group-talks-about-radio-with-repair-receipt': 'vis-s36-group-talks-about-radio-with-repair-receipt.png',
      's36-group-visits-small-cafe-after-repair-walk': 'vis-s36-group-visits-small-cafe-after-repair-walk.png',
      's36-alice-writes-private-observations-during-repair-wait': 'vis-s36-alice-writes-private-observations-during-repair-wait.png',
      's36-group-organizes-coffee-while-eric-talks-to-mechanic': 'vis-s36-group-organizes-coffee-while-eric-talks-to-mechanic.png',
      's36-alice-reflects-how-to-spend-repair-wait': 'vis-s36-alice-reflects-how-to-spend-repair-wait.png',
      's36-mechanic-explains-resolved-tire-puncture': 'vis-s36-mechanic-explains-resolved-tire-puncture.png',
      's36-damir-brings-coffee-while-eric-rests-at-garage': 'vis-s36-damir-brings-coffee-while-eric-rests-at-garage.png',
      's36-alice-puts-found-glove-in-van-door-pocket': 'vis-s36-alice-puts-found-glove-in-van-door-pocket.png',
      's60-alice-shares-four-uneven-chocolate-pieces': 'vis-s60-alice-shares-four-uneven-chocolate-pieces.png',
      's60-nick-presents-crooked-napkin-route-to-alice': 'vis-s60-nick-presents-crooked-napkin-route-to-alice.png',
      's60-alice-repairs-wooden-bird-head-with-tape': 'vis-s60-alice-repairs-wooden-bird-head-with-tape.png',
      's60-group-reacts-to-intact-wooden-bird-talisman': 'vis-s60-group-reacts-to-intact-wooden-bird-talisman.png',
      's60-four-friends-show-intact-souvenirs-during-blackout': 'vis-s60-four-friends-show-intact-souvenirs-during-blackout.png',
      's60-blackout-dinner-damir-discovers-lemon-on-bread': 'vis-s60-blackout-dinner-damir-discovers-lemon-on-bread.png',
      's18-eric-selects-saved-song-for-future-drive': 'vis-s18-eric-selects-saved-song-for-future-drive.png',
      's18-alice-eric-polite-goodbye-at-guesthouse-door': 'vis-s18-alice-eric-polite-goodbye-at-guesthouse-door.png',
      's18-alice-eric-return-walk-without-handholding': 'vis-s18-alice-eric-return-walk-without-handholding.png',
      's18-eric-returns-scarf-and-notes-song-on-map': 'vis-s18-eric-returns-scarf-and-notes-song-on-map.png',
      's18-eric-thanks-alice-for-detour-notebook': 'vis-s18-eric-thanks-alice-for-detour-notebook.png',
      's18-eric-asks-about-tomorrows-seat-without-pressure': 'vis-s18-eric-asks-about-tomorrows-seat-without-pressure.png',
      's18-four-friends-pack-in-hall-before-morning-departure': 'vis-s18-four-friends-pack-in-hall-before-morning-departure.png',
      's18-host-pins-alices-safe-detour-diagram': 'vis-s18-host-pins-alices-safe-detour-diagram.png',
      's28-alice-eric-sit-quietly-beside-car': 'vis-s28-alice-eric-sit-quietly-beside-car.png',
      's28-alice-eric-dance-two-steps-at-car': 'vis-s28-alice-eric-dance-two-steps-at-car.png',
      's28-eric-offers-alice-dry-socks-at-van': 'vis-s28-eric-offers-alice-dry-socks-at-van.png',
      's28-alice-eric-read-parking-sign-together': 'vis-s28-alice-eric-read-parking-sign-together.png',
      's28-eric-reveals-folded-backup-map': 'vis-s28-eric-reveals-folded-backup-map.png',
      's28-alice-asks-eric-to-lead-return-path': 'vis-s28-alice-asks-eric-to-lead-return-path.png',
      's28-alice-leads-marked-trail-at-fork': 'vis-s28-alice-leads-marked-trail-at-fork.png',
      's62-alice-shows-group-cookbook-recipe-at-dinner': 'vis-s62-alice-shows-group-cookbook-recipe-at-dinner.png',
      's62-alice-enjoys-hot-bun-with-phone-put-away': 'vis-s62-alice-enjoys-hot-bun-with-phone-put-away.png',
      's62-alice-receives-friends-new-kettle-photo': 'vis-s62-alice-receives-friends-new-kettle-photo.png',
      's62-alice-has-unhurried-breakfast-before-bookstore': 'vis-s62-alice-has-unhurried-breakfast-before-bookstore.png',
      's62-alice-adds-line-to-unsent-letter': 'vis-s62-alice-adds-line-to-unsent-letter.png',
      's62-alice-reflects-on-choosing-her-own-pace': 'vis-s62-alice-reflects-on-choosing-her-own-pace.png',
      's62-alice-sits-alone-at-quiet-pool': 'vis-s62-alice-sits-alone-at-quiet-pool.png',
      's62-alice-announces-a-day-of-her-own-to-group': 'vis-s62-alice-announces-a-day-of-her-own-to-group.png',
      's53-nick-closes-alices-novel-after-book-exchange': 'vis-s53-nick-closes-alices-novel-after-book-exchange.png',
      's53-alice-nick-discuss-future-coffee-without-filming-plans': 'vis-s53-alice-nick-discuss-future-coffee-without-filming-plans.png',
      's53-alice-receives-photo-of-empty-memory-card-at-night': 'vis-s53-alice-receives-photo-of-empty-memory-card-at-night.png',
      's53-nick-tells-eric-lost-glove-story-at-dinner': 'vis-s53-nick-tells-eric-lost-glove-story-at-dinner.png',
      's53-alice-nick-choose-strange-city-postcard': 'vis-s53-alice-nick-choose-strange-city-postcard.png',
      's53-alice-reflects-without-new-promises': 'vis-s53-alice-reflects-without-new-promises.png',
      's53-nick-shows-confirmation-of-private-footage-deletion': 'vis-s53-nick-shows-confirmation-of-private-footage-deletion.png',
      's53-nick-enjoys-warm-cinnamon-bun-without-phone': 'vis-s53-nick-enjoys-warm-cinnamon-bun-without-phone.png',
      's38-alice-nick-camera-free-square-bench': 'vis-s38-alice-nick-camera-free-square-bench.png',
      's39-damir-invites-alice-to-buy-bread': 'vis-s39-damir-invites-alice-to-buy-bread.png',
      's39-alice-damir-musical-postcard-shop': 'vis-s39-alice-damir-musical-postcard-shop.png',
      's39-alice-damir-repeat-unfamiliar-refrain': 'vis-s39-alice-damir-repeat-unfamiliar-refrain.png',
      's39-alice-invites-damir-to-try-cafe-dish': 'vis-s39-alice-invites-damir-to-try-cafe-dish.png',
      's39-damir-offers-separate-day-without-reproach': 'vis-s39-damir-offers-separate-day-without-reproach.png',
      's39-damir-gives-plans-in-advance': 'vis-s39-damir-gives-plans-in-advance.png',
      's39-alice-sets-alarm-for-morning-meeting': 'vis-s39-alice-sets-alarm-for-morning-meeting.png',
      's39-alice-damir-share-everyday-stories': 'vis-s39-alice-damir-share-everyday-stories.png',
      's39-damir-respects-no-renewed-romance': 'vis-s39-damir-respects-no-renewed-romance.png',
      's39-alice-reflects-without-rewriting-the-past': 'vis-s39-alice-reflects-without-rewriting-the-past.png',
      's21-alice-marks-bookstore-on-personal-map': 'vis-s21-alice-marks-bookstore-on-personal-map.png',
      's21-alice-texts-friend-without-photo': 'vis-s21-alice-texts-friend-without-photo.png',
      's21-alice-reviews-own-edits-with-private-notebook-closed': 'vis-s21-alice-reviews-own-edits-with-private-notebook-closed.png',
      's21-alice-reads-marinas-morning-reply': 'vis-s21-alice-reads-marinas-morning-reply.png',
      's21-four-friends-own-activities-after-alices-walk': 'vis-s21-four-friends-own-activities-after-alices-walk.png',
      's21-alice-crosses-out-soup-receipt-note': 'vis-s21-alice-crosses-out-soup-receipt-note.png',
      's21-ragna-labels-towels-as-alice-posts-note': 'vis-s21-ragna-labels-towels-as-alice-posts-note.png',
      's57-alice-damir-laugh-about-neighbors-dog': 'vis-s57-alice-damir-laugh-about-neighbors-dog.png',
      's57-nick-finds-charger-in-guesthouse-hall': 'vis-s57-nick-finds-charger-in-guesthouse-hall.png',
      's57-alice-damir-return-with-no-new-promises': 'vis-s57-alice-damir-return-with-no-new-promises.png',
      's57-alice-hugs-damir-and-wants-to-meet-again': 'vis-s57-alice-hugs-damir-and-wants-to-meet-again.png',
      's57-alice-initiates-harbor-kiss': 'vis-s57-alice-initiates-harbor-kiss.png',
      's57-alice-suggests-breakfast-together': 'vis-s57-alice-suggests-breakfast-together.png',
      's57-alice-damir-watch-sunrise-on-stone-step': 'vis-s57-alice-damir-watch-sunrise-on-stone-step.png',
      's57-alice-damir-walk-to-harbor-at-dawn': 'vis-s57-alice-damir-walk-to-harbor-at-dawn.png',
      's57-alice-damir-stairway-morning-coffee': 'vis-s57-alice-damir-stairway-morning-coffee.png',
      's48-eric-asks-about-alices-solo-cafe-hour': 'vis-s48-eric-asks-about-alices-solo-cafe-hour.png',
      's48-group-laughs-camera-free-walk-memory': 'vis-s48-group-laughs-camera-free-walk-memory.png',
      's48-alice-remembers-nick-film-title': 'vis-s48-alice-remembers-nick-film-title.png',
      's48-eric-returns-alices-paper-bookmark': 'vis-s48-eric-returns-alices-paper-bookmark.png',
      's48-alice-shows-shum-photo-to-nick-and-damir': 'vis-s48-alice-shows-shum-photo-to-nick-and-damir.png',
      's48-alice-invites-friends-to-meet-again': 'vis-s48-alice-invites-friends-to-meet-again.png',
      's48-third-candid-group-self-timer-photo': 'vis-s48-third-candid-group-self-timer-photo.png',
      's48-final-breakfast-with-icelandic-cookbook': 'vis-s48-final-breakfast-with-icelandic-cookbook.png',
      's37-eric-shows-sister-gift-message': 'vis-s37-eric-shows-sister-gift-message.png',
      's37-alice-eric-invent-a-silly-game-rule': 'vis-s37-alice-eric-invent-a-silly-game-rule.png',
      's37-alice-eric-discuss-shared-day-expectations': 'vis-s37-alice-eric-discuss-shared-day-expectations.png',
      's37-eric-asks-when-alice-is-ready': 'vis-s37-eric-asks-when-alice-is-ready.png',
      's37-friends-laugh-over-missing-hat': 'vis-s37-friends-laugh-over-missing-hat.png',
      's37-nick-asks-for-more-late-breakfast': 'vis-s37-nick-asks-for-more-late-breakfast.png',
      's37-alice-eric-early-walk-with-one-thermos': 'vis-s37-alice-eric-early-walk-with-one-thermos.png',
      's37-alice-eric-enter-separate-guesthouse-rooms': 'vis-s37-alice-eric-enter-separate-guesthouse-rooms.png',
      's37-alice-reflects-after-honest-conversation': 'vis-s37-alice-reflects-after-honest-conversation.png',
      's37-eric-explains-weather-log-in-fishing-museum': 'vis-s37-eric-explains-weather-log-in-fishing-museum.png',
      's54-nick-shows-bookmark-in-bird-book': 'vis-s54-nick-shows-bookmark-in-bird-book.png',
      's54-nick-recalls-camera-free-coffee': 'vis-s54-nick-recalls-camera-free-coffee.png',
      's54-group-applauds-at-karaoke-table': 'vis-s54-group-applauds-at-karaoke-table.png',
      's54-alice-sings-quietly-for-nick': 'vis-s54-alice-sings-quietly-for-nick.png',
      's54-alice-accepts-nick-invitation-camera-free': 'vis-s54-alice-accepts-nick-invitation-camera-free.png',
      's54-nick-confesses-on-guesthouse-porch': 'vis-s54-nick-confesses-on-guesthouse-porch.png',
      's42-group-laughs-together-at-evening-table': 'vis-s42-group-laughs-together-at-evening-table.png',
      's42-alice-leaves-cafe-after-honest-answer': 'vis-s42-alice-leaves-cafe-after-honest-answer.png',
      's42-alice-gives-honest-ending-answer': 'vis-s42-alice-gives-honest-ending-answer.png',
      's42-alice-declines-to-promise-next-meeting': 'vis-s42-alice-declines-to-promise-next-meeting.png',
      's42-alice-tentatively-plans-meeting': 'vis-s42-alice-tentatively-plans-meeting.png',
      's42-alice-reflects-before-future-decision': 'vis-s42-alice-reflects-before-future-decision.png',
      's42-nick-bakery-phone-put-away': 'vis-s42-nick-bakery-phone-put-away.png',
      's59-alice-saves-inga-repaired-boardwalk-photo': 'vis-s59-alice-saves-inga-repaired-boardwalk-photo.png',
      's59-group-sings-childhood-tunes': 'vis-s59-group-sings-childhood-tunes.png',
      's59-group-debates-road-song-with-keys': 'vis-s59-group-debates-road-song-with-keys.png',
      's59-group-sandwiches-and-napkins-in-van': 'vis-s59-group-sandwiches-and-napkins-in-van.png',
      's55-horse-postcard-and-sheep-socks-callback': 'vis-s55-horse-postcard-and-sheep-socks-callback.png',
      's55-damir-whistles-familiar-melody-at-gates': 'vis-s55-damir-whistles-familiar-melody-at-gates.png',
      's55-group-reunites-at-farm-gates': 'vis-s55-group-reunites-at-farm-gates.png',
      's55-damir-removes-gloves-and-asks-music': 'vis-s55-damir-removes-gloves-and-asks-music.png',
      's55-alice-shows-damir-shum-photo': 'vis-s55-alice-shows-damir-shum-photo.png',
      's55-damir-adjusts-shum-saddle': 'vis-s55-damir-adjusts-shum-saddle.png',
      's55-alice-damir-water-pause-after-riding': 'vis-s55-alice-damir-water-pause-after-riding.png',
      's38-alice-nick-respect-recording-boundary': 'vis-s38-alice-nick-respect-recording-boundary.png',
      's38-alice-nick-ordinary-walk-after-choice': 'vis-s38-alice-nick-ordinary-walk-after-choice.png',
      's38-alice-nick-exchange-two-used-books': 'vis-s38-alice-nick-exchange-two-used-books.png',
      's38-alice-nick-coffee-weather-joke': 'vis-s38-alice-nick-coffee-weather-joke.png',
      's38-nick-posts-glove-alice-keeps-receipt': 'vis-s38-nick-posts-glove-alice-keeps-receipt.png',
      's38-alice-declines-weekend-promise': 'vis-s38-alice-declines-weekend-promise.png',
      's38-alice-invites-nick-ordinary-weekend': 'vis-s38-alice-invites-nick-ordinary-weekend.png',
      's38-alice-reflects-on-ordinary-day': 'vis-s38-alice-reflects-on-ordinary-day.png',
      's26-damir-lets-alice-enter-first': 'vis-s26-damir-lets-alice-enter-first.png',
      's26-damir-holds-door-for-hostess': 'vis-s26-damir-holds-door-for-hostess.png',
      's26-alice-returns-house-eric-stays-car': 'vis-s26-alice-returns-house-eric-stays-car.png',
      's26-alice-damir-cups-and-separate-rooms': 'vis-s26-alice-damir-cups-and-separate-rooms.png',
      's26-alice-reflects-on-own-principle': 'vis-s26-alice-reflects-on-own-principle.png',
      's26-alice-nick-honest-sink-answer': 'vis-s26-alice-nick-honest-sink-answer.png',
      's26-eric-leaves-first-after-answer': 'vis-s26-eric-leaves-first-after-answer.png',
      's26-alice-eric-honest-doorframe-answer': 'vis-s26-alice-eric-honest-doorframe-answer.png',
      's26-alice-crosses-out-opening-line': 'vis-s26-alice-crosses-out-opening-line.png',
      's09-eric-offers-dry-napkin': 'vis-s09-eric-offers-dry-napkin.png',
      's09-alice-phone-away-road-to-vik': 'vis-s09-alice-phone-away-road-to-vik.png',
      's09-alice-writes-editor-draft-in-van': 'vis-s09-alice-writes-editor-draft-in-van.png',
      's09-alice-records-different-observations': 'vis-s09-alice-records-different-observations.png',
      's09-boy-recovers-mitten-and-waves': 'vis-s09-boy-recovers-mitten-and-waves.png',
      's09-alice-pauses-midway-on-stairs': 'vis-s09-alice-pauses-midway-on-stairs.png',
      's09-mother-ties-child-shoelace': 'vis-s09-mother-ties-child-shoelace.png',
      's09-group-approaches-wind-shelter': 'vis-s09-group-approaches-wind-shelter.png',
      's09-nick-jokes-about-failed-view': 'vis-s09-nick-jokes-about-failed-view.png',
      's09-damir-notices-van-before-tea': 'vis-s09-damir-notices-van-before-tea.png',
      's38-nick-offers-two-museum-tickets': 'vis-s38-nick-offers-two-museum-tickets.png',
      's65-alice-midnight-stair-descent': 'vis-s65-alice-midnight-stair-descent.png',
      's38-nick-addresses-glove-envelope': 'vis-s38-nick-addresses-glove-envelope.png',
      's38-alice-nick-museum-family-photo': 'vis-s38-alice-nick-museum-family-photo.png',
      's49-eric-invites-alice-before-dance': 'vis-s49-eric-invites-alice-before-dance.png',
      's18-alice-takes-second-thermos': 'vis-s18-alice-takes-second-thermos.png',
      's18-eric-brings-two-thermoses': 'vis-s18-eric-brings-two-thermoses.png',
      's11-nick-front-seat-and-alice-note': 'vis-s11-nick-front-seat-and-alice-note.png',
      's11-group-walks-woman-to-bus-stop': 'vis-s11-group-walks-woman-to-bus-stop.png',
      's65-alice-revises-private-notebook': 'vis-s65-alice-revises-private-notebook.png',
      's65-damir-kind-word-at-doorway': 'vis-s65-damir-kind-word-at-doorway.png',
      's61-alice-bun-at-cafe-window': 'vis-s61-alice-bun-at-cafe-window.png',
      's61-alice-morning-friend-reply': 'vis-s61-alice-morning-friend-reply.png',
      's61-alice-packs-blue-cup-and-sends-paragraph': 'vis-s61-alice-packs-blue-cup-and-sends-paragraph.png',
      's61-alice-browses-used-book-shelf': 'vis-s61-alice-browses-used-book-shelf.png',
      's61-alice-eats-bun-alone-on-bench': 'vis-s61-alice-eats-bun-alone-on-bench.png',
      's61-alice-messages-group-before-solo-walk': 'vis-s61-alice-messages-group-before-solo-walk.png',
      's61-alice-pauses-at-guesthouse-choice': 'vis-s61-alice-pauses-at-guesthouse-choice.png',
      's61-alice-recovers-windblown-edit-page': 'vis-s61-alice-recovers-windblown-edit-page.png',
      's61-eric-passes-bread-damir-clears-table': 'vis-s61-eric-passes-bread-damir-clears-table.png',
      's61-alice-rejoins-group-with-cup-parcel': 'vis-s61-alice-rejoins-group-with-cup-parcel.png',
      's15-shared-file-nick-trims-alice-receipt': 'vis-s15-shared-file-nick-trims-alice-receipt.png',
      's15-privacy-alice-carries-case-nick-notebook': 'vis-s15-privacy-alice-carries-case-nick-notebook.png',
      's15-observed-alice-shows-notebook-line': 'vis-s15-observed-alice-shows-notebook-line.png',
      's15-evening-alice-eric-walk-to-lamp': 'vis-s15-evening-alice-eric-walk-to-lamp.png',
      's15-evening-alice-eric-bird-field-guide': 'vis-s15-evening-alice-eric-bird-field-guide.png',
      's15-alice-closes-private-draft-in-van': 'vis-s15-alice-closes-private-draft-in-van.png',
      's15-van-nick-asks-eric-audio-consent': 'vis-s15-van-nick-asks-eric-audio-consent.png',
      's15-damir-alice-share-bun-halves-at-van': 'vis-s15-damir-alice-share-bun-halves-at-van.png',
      's15-nick-chooses-battery-camera-on-rail': 'vis-s15-nick-chooses-battery-camera-on-rail.png',
      's15-nick-wants-to-walk-before-recording': 'vis-s15-nick-wants-to-walk-before-recording.png',
      's14-alice-initiates-unplanned-evening-walk': 'vis-s14-alice-initiates-unplanned-evening-walk.png',
      's14-alice-shows-eric-bird-tracks-photo': 'vis-s14-alice-shows-eric-bird-tracks-photo.png',
      's14-short-route-listen-to-stream-not-record': 'vis-s14-short-route-listen-to-stream-not-record.png',
      's14-van-damir-front-nick-headphones-alice-notebook': 'vis-s14-van-damir-front-nick-headphones-alice-notebook.png',
      's14-group-water-check-at-van': 'vis-s14-group-water-check-at-van.png',
      's14-nick-shows-sound-notes-at-van': 'vis-s14-nick-shows-sound-notes-at-van.png',
      's14-skaftafell-sunlight-overlook-chosen-pace': 'vis-s14-skaftafell-sunlight-overlook-chosen-pace.png',
      's14-group-agrees-return-time-at-bench': 'vis-s14-group-agrees-return-time-at-bench.png',
      's14-alice-helps-eric-wet-glove-sleeve': 'vis-s14-alice-helps-eric-wet-glove-sleeve.png',
      's14-eric-wet-glove-humor-before-contact': 'vis-s14-eric-wet-glove-humor-before-contact.png',
      's13-damir-holds-notebook-page-at-alice-request': 'vis-s13-damir-holds-notebook-page-at-alice-request.png',
      's13-nick-waves-to-child-camera-capped': 'vis-s13-nick-waves-to-child-camera-capped.png',
      's13-eric-alice-closes-private-notebook': 'vis-s13-eric-alice-closes-private-notebook.png',
      's13-return-damir-offers-chocolate': 'vis-s13-return-damir-offers-chocolate.png',
      's13-return-alice-damir-nick-grocery-sorting': 'vis-s13-return-alice-damir-nick-grocery-sorting.png',
      's13-skaftafell-eric-checks-return-sign': 'vis-s13-skaftafell-eric-checks-return-sign.png',
      's13-skaftafell-alice-unsent-draft': 'vis-s13-skaftafell-alice-unsent-draft.png',
      's13-skaftafell-alice-nick-gravel-sound': 'vis-s13-skaftafell-alice-nick-gravel-sound.png',
      's13-skaftafell-water-and-sound-coordination': 'vis-s13-skaftafell-water-and-sound-coordination.png',
      's13-vik-nick-packs-camera-before-trail': 'vis-s13-vik-nick-packs-camera-before-trail.png',
      's13-vik-group-road-sandwich-breakfast': 'vis-s13-vik-group-road-sandwich-breakfast.png',
      's10-alice-eric-road-song-unsalted-nuts': 'vis-s10-alice-eric-road-song-unsalted-nuts.png',
      's10-eric-returns-erased-waterfall-postcard': 'vis-s10-eric-returns-erased-waterfall-postcard.png',
      's10-alice-eric-waterfall-proof-postcard': 'vis-s10-alice-eric-waterfall-proof-postcard.png',
      's30-alice-damir-exchange-horse-postcard-sheep-socks': 'vis-s30-alice-damir-exchange-horse-postcard-sheep-socks.png',
      's30-alice-damir-share-earbuds-new-song': 'vis-s30-alice-damir-share-earbuds-new-song.png',
      's30-damir-corrects-chocolate-filling': 'vis-s30-damir-corrects-chocolate-filling.png',
      's30-alice-damir-leave-cafe-no-new-agreement': 'vis-s30-alice-damir-leave-cafe-no-new-agreement.png',
      's30-alice-damir-lunch-no-premature-promise': 'vis-s30-alice-damir-lunch-no-premature-promise.png',
      's30-alice-damir-clinic-interview-letter': 'vis-s30-alice-damir-clinic-interview-letter.png',
      's19-alice-nick-sincere-tea-across-table': 'vis-s19-alice-nick-sincere-tea-across-table.png',
      's19-alice-keeps-impossible-film-title-note': 'vis-s19-alice-keeps-impossible-film-title-note.png',
      's19-nick-asks-to-enter-kitchen': 'vis-s19-nick-asks-to-enter-kitchen.png',
      's19-nick-packs-camera-before-bakery': 'vis-s19-nick-packs-camera-before-bakery.png',
      's19-alice-nick-choose-cafe-by-bread': 'vis-s19-alice-nick-choose-cafe-by-bread.png',
      's19-group-breakfast-ordinary-conversation': 'vis-s19-group-breakfast-ordinary-conversation.png',
      's19-nick-offers-bread-not-recording': 'vis-s19-nick-offers-bread-not-recording.png',
      's19-alice-nick-joke-unrecorded-film-title': 'vis-s19-alice-nick-joke-unrecorded-film-title.png',
      's19-alice-shows-private-photo-in-own-hands': 'vis-s19-alice-shows-private-photo-in-own-hands.png',
      's19-nick-offers-tea-laptop-closed': 'vis-s19-nick-offers-tea-laptop-closed.png',
      's19-nick-saves-empty-trail-edit': 'vis-s19-nick-saves-empty-trail-edit.png',
      's19-alice-nick-leave-pool-reflections': 'vis-s19-alice-nick-leave-pool-reflections.png',
      's19-nick-stops-at-corner-alice-walks-alone': 'vis-s19-nick-stops-at-corner-alice-walks-alone.png',
      's19-alice-nick-guesthouse-threshold': 'vis-s19-alice-nick-guesthouse-threshold.png',
      's19-alice-finds-locker-wristband': 'vis-s19-alice-finds-locker-wristband.png',
      's19-alice-nick-water-no-photo': 'vis-s19-alice-nick-water-no-photo.png',
      's19-alice-private-reflections-photo': 'vis-s19-alice-private-reflections-photo.png',
      's19-nick-offers-dance-before-contact': 'vis-s19-nick-offers-dance-before-contact.png',
      's66-damir-alice-two-clean-mugs': 'vis-s66-damir-alice-two-clean-mugs.png',
      's66-damir-shows-three-friends-photo': 'vis-s66-damir-shows-three-friends-photo.png',
      's66-alice-quiet-terrace-alone': 'vis-s66-alice-quiet-terrace-alone.png',
      's66-alice-joins-doorway-planning': 'vis-s66-alice-joins-doorway-planning.png',
      's66-alice-clips-hat-scarf-note': 'vis-s66-alice-clips-hat-scarf-note.png',
      's66-folded-note-under-door': 'vis-s66-folded-note-under-door.png',
      's66-alice-saves-ace-notebook': 'vis-s66-alice-saves-ace-notebook.png',
      's66-alice-sugar-nick-yellow-hat': 'vis-s66-alice-sugar-nick-yellow-hat.png',
      's66-alice-terrace-eric-phone-call': 'vis-s66-alice-terrace-eric-phone-call.png',
      's66-alice-writes-marina-first-lines': 'vis-s66-alice-writes-marina-first-lines.png',
      's66-eric-offers-two-wipes': 'vis-s66-eric-offers-two-wipes.png',
      's66-damir-returns-scarf': 'vis-s66-damir-returns-scarf.png',
      's07-nick-makes-space-at-stove': 'vis-s07-nick-makes-space-at-stove.png',
      's07-nick-announces-pasta': 'vis-s07-nick-announces-pasta.png',
      's07-eric-nick-kitchen-callback': 'vis-s07-eric-nick-kitchen-callback.png',
      's07-nick-asks-before-camera': 'vis-s07-nick-asks-before-camera.png',
      's07-alice-eric-group-photo-review': 'vis-s07-alice-eric-group-photo-review.png',
      's07-nick-cropped-video-consent': 'vis-s07-nick-cropped-video-consent.png',
      's07-alice-keeps-private-notebook': 'vis-s07-alice-keeps-private-notebook.png',
      's07-private-photo-exchange-nick': 'vis-s07-private-photo-exchange-nick.png',
      's07-group-self-timer-photo': 'vis-s07-group-self-timer-photo.png',
      's07-alice-own-photo-choice': 'vis-s07-alice-own-photo-choice.png',
      's07-yellow-hat-signal-equipment': 'vis-s07-yellow-hat-signal-equipment.png',
      's07-nick-yellow-hat-on-hook': 'vis-s07-nick-yellow-hat-on-hook.png',
      's07-nick-wet-sleeve-footage': 'vis-s07-nick-wet-sleeve-footage.png',
      's03-alice-damir-silent-green-crossing': 'vis-s03-alice-damir-silent-green-crossing.png',
      's03-alice-damir-walk-to-pharmacy': 'vis-s03-alice-damir-walk-to-pharmacy.png',
      's03-group-dinner-ordinary-greeting': 'vis-s03-group-dinner-ordinary-greeting.png',
      's03-alice-private-message-entry': 'vis-s03-alice-private-message-entry.png',
      's20-alice-damir-breakfast-chat': 'vis-s20-alice-damir-breakfast-chat.png',
      's20-damir-corrected-shopping-list': 'vis-s20-damir-corrected-shopping-list.png',
      's20-alice-independent-bag-lift': 'vis-s20-alice-independent-bag-lift.png',
      's20-damir-alice-bag-space': 'vis-s20-damir-alice-bag-space.png',
      's20-damir-apartment-wall-phone': 'vis-s20-damir-apartment-wall-phone.png',
      's20-damir-fish-postcard': 'vis-s20-damir-fish-postcard.png',
      's20-damir-alice-grain-choice': 'vis-s20-damir-alice-grain-choice.png',
      's26-alice-group-decision': 'vis-s26-alice-group-decision.png',
      's05-bakery-exit-to-van': 'vis-s05-bakery-exit-to-van.png',
      's05-bakery-bread-order-counter': 'vis-s05-bakery-bread-order-counter.png',
      's05-bakery-camera-on-floor': 'vis-s05-bakery-camera-on-floor.png',
      's05-bakery-camera-on-chair': 'vis-s05-bakery-camera-on-chair.png',
      's04-alice-guesthouse-empty-draft': 'vis-s04-alice-guesthouse-empty-draft.png',
      's04-guesthouse-doorway-arrival': 'vis-s04-guesthouse-doorway-arrival.png',
      's04-guesthouse-luggage-unload': 'vis-s04-guesthouse-luggage-unload.png',
      's04-guesthouse-parking-wait': 'vis-s04-guesthouse-parking-wait.png',
      's04-eric-alice-windy-car-door': 'vis-s04-eric-alice-windy-car-door.png',
      's03-damir-alice-separate-walk': 'vis-s03-damir-alice-separate-walk.png',
      's03-damir-pharmacy-receipt': 'vis-s03-damir-pharmacy-receipt.png',
      's03-damir-pharmacy-purchases': 'vis-s03-damir-pharmacy-purchases.png',
      's62-alice-bookstore-choice-corrected': 'vis-s62-alice-bookstore-choice-corrected.png',
      's55-shum-first-step-corrected': 'vis-s55-shum-first-step-corrected.png',
      's16-guesthouse-daylight-arrival': 'vis-s16-guesthouse-daylight-arrival.png',
      's16-damir-guesthouse-tea-return': 'vis-s16-damir-guesthouse-tea-return.png',
      's16-damir-guesthouse-whale-tea': 'vis-s16-damir-guesthouse-whale-tea.png',
      's16-damir-guesthouse-respectful-space': 'vis-s16-damir-guesthouse-respectful-space.png',
      's16-damir-guesthouse-quiet-request': 'vis-s16-damir-guesthouse-quiet-request.png',
      's58-seydisfjordur-evening-conversation': 'vis-s58-seydisfjordur-evening-conversation.png',
      's58-group-checkout-community-note': 'vis-s58-group-checkout-community-note.png',
      's58-alice-salt-noticeboard': 'vis-s58-alice-salt-noticeboard.png',
      's58-nick-parsley-in-basket': 'vis-s58-nick-parsley-in-basket.png',
      's58-nick-parsley-beard': 'vis-s58-nick-parsley-beard.png',
      's58-nick-choosing-herbs': 'vis-s58-nick-choosing-herbs.png',
      's58-eric-bread-memory': 'vis-s58-eric-bread-memory.png',
      's58-eric-asks-about-bread': 'vis-s58-eric-asks-about-bread.png',
      's58-damir-crooked-potato': 'vis-s58-damir-crooked-potato.png',
      's58-damir-sorting-potatoes': 'vis-s58-damir-sorting-potatoes.png',
      's58-seydisfjordur-group-grocery-shopping': 'vis-s58-seydisfjordur-group-grocery-shopping.png',
      's58-seydisfjordur-group-grocery-walk': 'vis-s58-seydisfjordur-group-grocery-walk.png',
      's61-hofn-alice-ceramic-cup': 'vis-s61-hofn-alice-ceramic-cup.png',
      's61-hofn-ragna-cafe-counter': 'vis-s61-hofn-ragna-cafe-counter.png',
      's61-hofn-ragna-cafe-conversation': 'vis-s61-hofn-ragna-cafe-conversation.png',
      's61-hofn-marina-phone-call': 'vis-s61-hofn-marina-phone-call.png',
      's14-skaftafell-chosen-walking-pace': 'vis-s14-skaftafell-chosen-walking-pace.png',
      's66-terrace-alice-accepted-tea': 'vis-s66-terrace-alice-accepted-tea.png',
      's66-hveragerdi-alice-first-paragraph': 'vis-s66-hveragerdi-alice-first-paragraph.png',
      's13-skaftafell-damir-paper-map': 'vis-s13-skaftafell-damir-paper-map.png',
      's13-skaftafell-trail-coordination': 'vis-s13-skaftafell-trail-coordination.png',
      's13-skaftafell-notebook-remembered-voices': 'vis-s13-skaftafell-notebook-remembered-voices.png',
      's19-hofn-nick-playful-street-dance': 'vis-s19-hofn-nick-playful-street-dance.png',
      's19-hofn-nick-consensual-hug': 'vis-s19-hofn-nick-consensual-hug.png',
      's19-hofn-nick-consensual-kiss': 'vis-s19-hofn-nick-consensual-kiss.png',
      's19-hofn-street-neutral-conversation': 'vis-s19-hofn-street-neutral-conversation.png',
      's08-roadside-group-recording-review': 'vis-s08-roadside-group-recording-review.png',
      's08-roadside-nick-spinning-top': 'vis-s08-roadside-nick-spinning-top.png',
      's08-roadside-nick-tripod-interview': 'vis-s08-roadside-nick-tripod-interview.png',
      's08-corridor-interview-invitation': 'vis-s08-corridor-interview-invitation.png',
      's08-guesthouse-staircase-conversation': 'vis-s08-guesthouse-staircase-conversation.png',
      's12-vik-street-draft-conversation': 'vis-s12-vik-street-draft-conversation.png',
      's12-vik-stationery-notebook': 'vis-s12-vik-stationery-notebook.png',
      's12-vik-guesthouse-towel-game': 'vis-s12-vik-guesthouse-towel-game.png',
      's09-skogafoss-found-mitten': 'vis-s09-skogafoss-found-mitten.png',
      's09-skogafoss-damir-tea': 'vis-s09-skogafoss-damir-tea.png',
      's09-skogafoss-nick-missed-frame': 'vis-s09-skogafoss-nick-missed-frame.png',
      's09-skogafoss-eric-remembered-road': 'vis-s09-skogafoss-eric-remembered-road.png',
      's09-skogafoss-shelter-conversation': 'vis-s09-skogafoss-shelter-conversation.png',
      's09-van-morning-conversation': 'vis-s09-van-morning-conversation.png',
      's65-corridor-improvised-dinner': 'vis-s65-corridor-improvised-dinner.png',
      's65-first-grocery-shop': 'vis-s65-first-grocery-shop.png',
      's65-guesthouse-locked-kitchen': 'vis-s65-guesthouse-locked-kitchen.png',
      's09-skogafoss-trail': 'vis-s09-skogafoss-trail.webp',
      's13-skaftafell-travelers': 'vis-s13-skaftafell-travelers.webp',
      's15-jokulsarlon-lagoon': 'vis-s15-jokulsarlon-lagoon.webp',
      's15-lagoon-nick-talk': 'vis-s15-lagoon-nick-talk.png',
      's66-terrace-eric-talk': 'vis-s66-terrace-eric-talk.png',
      's18-hofn-harbour': 'vis-s18-hofn-harbour.webp',
      's08-guesthouse-strap': 'vis-s08-guesthouse-strap.png',
      's66-hveragerdi-greenhouse': 'vis-s66-hveragerdi-greenhouse.png',
      's66-greenhouse-team': 'vis-s66-greenhouse-team.png',
      's03-damir-waterfront-talk': 'vis-s03-damir-waterfront-talk.png',
      's33-nick-hotel-confrontation': 'vis-s33-nick-hotel-confrontation.png',
      's53-akureyri-pool-tea': 'vis-s53-akureyri-pool-tea.png',
      's06-trailhead-thermos': 'vis-s06-trailhead-thermos.png',
      's08-corridor-nick-missing-boot': 'vis-s08-corridor-nick-missing-boot.png',
      's05-bakery-order-wait': 'vis-s05-bakery-order-wait.png',
      's65-midnight-eric-alice': 'vis-s65-midnight-eric-alice.png',
      's04-guesthouse-group-playback': 'vis-s04-guesthouse-group-playback.png',
      's06-eric-alice-before-touch': 'vis-s06-eric-alice-before-touch.png',
      's66-nick-terrace-tea-offer': 'vis-s66-nick-terrace-tea-offer.png',
      's08-roadside-object-interviews': 'vis-s08-roadside-object-interviews.png',
      's13-trail-team-discussion': 'vis-s13-trail-team-discussion.png',
      's19-pool-lobby-reflections': 'vis-s19-pool-lobby-reflections.png',
      's03-damir-city-crossing': 'vis-s03-damir-city-crossing.png',
      's10-vik-road-song': 'vis-s10-vik-road-song.png',
      's10-vik-guesthouse-arrival': 'vis-s10-vik-guesthouse-arrival.png',
      's12-vik-cafe-damir': 'vis-s12-vik-cafe-damir.png',
      's12-vik-street-day': 'vis-s12-vik-street-day.png',
      's13-skaftafell-visitor-parking': 'vis-s13-skaftafell-visitor-parking.png',
      's13-skaftafell-travelers': 'vis-s13-skaftafell-travelers.webp',
      's14-skaftafell-pace': 'vis-s14-skaftafell-pace.png',
      's14-lagoon-road': 'vis-s14-lagoon-road.png',
      's15-jokulsarlon-parking-day': 'vis-s15-jokulsarlon-parking-day.png',
      's16-guesthouse-help': 'vis-s16-guesthouse-help.png',
      's16-kitchen-soup': 'vis-s16-kitchen-soup.png',
      's17-hofn-guesthouse': 'vis-s17-hofn-guesthouse.png',
      's19-hofn-pool': 'vis-s19-hofn-pool.png',
      'hofn-open-pool-evening': 'vis-hofn-open-pool-evening.png',
      's19-hofn-pool-camera-free': 'vis-s19-hofn-pool-camera-free.png',
      's20-hofn-damir-kitchen': 'vis-s20-hofn-damir-kitchen.png',
      's21-alice-hofn-room': 'vis-s21-alice-hofn-room.png',
      's61-hofn-streets': 'vis-s61-hofn-streets.png',
      's18-hofn-dance-lights': 'vis-s18-hofn-dance-lights.webp',
      's23-eric-harbor-plan': 'vis-s23-eric-harbor-plan.png',
      'roadside-cafe': 'vis-s02-roadside-cafe.png',
      'guesthouse-morning': 'vis-s03-guesthouse-morning.png',
      'damir-coffee-cg': 'vis-s03-damir.png',
      's07-kitchen-pasta': 'vis-s07-kitchen-pasta.png',
      's07-kitchen-cards': 'vis-s07-kitchen-cards.png',
      's18-hofn-breakfast-morning': 'vis-s18-hofn-breakfast-morning.png',
      's18-hofn-room-morning': 'vis-s18-hofn-room-morning.png',
      's18-hofn-breakfast-group': 'vis-s18-hofn-breakfast-group.png',
      's26-eastfjords-guesthouse-courtyard': 'vis-s26-eastfjords-guesthouse-courtyard.png',
      's26-eastfjords-courtyard-group': 'vis-s26-eastfjords-courtyard-group.png',
      's26-eric-choice': 'vis-s26-eric-choice.png',
      's26-eric-car-conversation': 'vis-s26-eric-car-conversation.png',
      's26-nick-choice': 'vis-s26-nick-choice.png',
      's26-nick-steps-conversation': 'vis-s26-nick-steps-conversation.png',
      's26-damir-entrance-conversation': 'vis-s26-damir-entrance-conversation.png',
      's26-damir-choice': 'vis-s26-damir-choice.png',
      's26-alice-choice': 'vis-s26-alice-choice.png',
      's26-alice-group-decision': 'vis-s26-alice-group-decision.png',
      's38-alice-nick-ordinary-day': 'vis-s38-alice-nick-ordinary-day.png',
      's39-alice-damir-cafe': 'vis-s39-alice-damir-cafe.png',
      's39-alice-damir-cafe-walk': 'vis-s39-alice-damir-cafe-walk.png',
      's44-eric-epilogue-month-later': 'vis-s44-eric-epilogue-month-later.png',
      's45-nick-home-epilogue-month-later': 'vis-s45-nick-home-epilogue-month-later.png',
      's46-airport-bus-day': 'vis-s46-airport-bus-day.png',
      's46-damir-epilogue-month-later': 'vis-s46-damir-epilogue-month-later.png',
      's47-alice-home-epilogue-month-later': 'vis-s47-alice-home-epilogue-month-later.png',
      's48-guesthouse-exit-group': 'vis-s48-guesthouse-exit-group.png',
    };
    const mobileViewport = await page.evaluate(() => innerWidth <= 680);
    const expectedSource = mobileViewport ? (mobileCgSources.get(expectedMediaId) || files[expectedMediaId]) : files[expectedMediaId];
    assert.ok((await image.getAttribute('src'))?.endsWith(`/assets/${expectedSource}`), `${label}: wrong media URL`);
    if (process.env.M4_BROWSER_DEBUG) console.log(`M4_BROWSER_IMAGE_WAIT: ${label} src=${expectedSource}`);
    await page.waitForFunction(() => {
      const img = document.querySelector('.ludory-narrative__stage img');
      return img?.complete && img.naturalWidth > 0;
    }, undefined, { timeout: 10000 });
    if (process.env.M4_BROWSER_DEBUG) console.log(`M4_BROWSER_IMAGE_READY: ${label}`);
    await image.evaluate(async img => { if (typeof img.decode === 'function') await img.decode(); });
    if (process.env.M4_BROWSER_DEBUG) console.log(`M4_BROWSER_IMAGE_DECODED: ${label}`);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.ok((await image.getAttribute('alt'))?.length, `${label}: accessible image description missing`);
    assert.equal(await stage.getAttribute('data-degraded'), null, `${label}: image degraded`);
    const expectedComposition = mobileCgCompositions.get(expectedMediaId);
    const expectedDesktopMedia = files[expectedMediaId];
    assert.equal(await stage.getAttribute('data-original-cg-media'), expectedDesktopMedia,
      `${label}: stale desktop media metadata on reused image element`);
    const sourceMode = await stage.getAttribute('data-original-cg-source-mode');
    if (expectedComposition) {
      const actualComposition = await stage.getAttribute('data-original-cg-composition');
      assert.equal(actualComposition, expectedComposition, `${label}: wrong approved mobile composition`);
      if (mobileViewport && mobileCgSources.has(expectedMediaId)) assert.equal(sourceMode, 'portrait', `${label}: portrait source not active`);
    }
    const geometry = await image.boundingBox();
    assert.ok(geometry && geometry.width > 0 && geometry.height > 0, `${label}: image has no rendered area`);
    if (expectedComposition && await page.evaluate(() => innerWidth <= 680)) {
      assert.ok(Math.abs(geometry.y) <= 1,
        `${label}: portrait must extend behind floating navigation (no empty header strip): ${JSON.stringify(geometry)}`);
      const nav = await page.evaluate(() => [...document.querySelectorAll('.reader-chrome button,.ludory-narrative__toolbar button')].filter(e => e.getBoundingClientRect().width>0).map(e => { const css=getComputedStyle(e), rect=e.getBoundingClientRect();return {width:rect.width,height:rect.height,border:css.borderTopWidth,bg:css.backgroundColor,weight:css.fontWeight}; }));
      assert.ok(nav.length >= 2 && nav.every(e=>e.width>=44&&e.height>=44&&e.border==='0px'&&e.bg==='rgba(0, 0, 0, 0)'&&e.weight==='500'), `${label}: floating text controls remain accessible ${JSON.stringify(nav)}`);
    }
    const intentionallyFramed = expectedComposition?.startsWith('a2-') && !(mobileViewport && sourceMode === 'portrait');
    if (!intentionallyFramed) {
      assert.ok(geometry.x >= -2 && geometry.y >= -2 &&
        geometry.x + geometry.width <= (await page.evaluate(() => innerWidth)) + 2 &&
        geometry.y + geometry.height <= (await page.evaluate(() => innerHeight)) + 2,
      `${label}: image is clipped by the viewport: ${JSON.stringify(geometry)}`);
    }
    if (['damir-coffee-cg', 's07-kitchen-pasta', 's07-kitchen-cards', 's26-eric-choice',
      's26-nick-choice', 's26-damir-choice', 's26-alice-choice', 's38-alice-nick-ordinary-day',
      's39-alice-damir-cafe', 's39-alice-damir-cafe-walk'].includes(expectedMediaId) &&
      await page.evaluate(() => innerWidth <= 680)) {
      const objectFit = await image.evaluate(element => getComputedStyle(element).objectFit);
      assert.equal(objectFit, 'contain', `${label}: mobile CG must preserve the complete authored frame`);
      if (mobileCgSources.has(expectedMediaId)) {
        assert.equal(await image.evaluate(element => getComputedStyle(element).transform), 'none',
          `${label}: mobile source must not use an uncontrolled crop transform`);
      }
    }
  }
  await assertViewport(page, label);
}

async function assertViewport(page, label) {
  const geometry = await page.evaluate(() => {
    const panelElement = document.querySelector('.ludory-narrative__panel');
    const panel = panelElement?.getBoundingClientRect();
    const reader = document.querySelector('.ludory-narrative')?.getBoundingClientRect();
    const stage = document.querySelector('.ludory-narrative__stage')?.getBoundingClientRect();
    const menu = document.querySelector('[data-ui="open-menu"]')?.getBoundingClientRect();
    const toolbar = document.querySelector('.ludory-narrative__toolbar')?.getBoundingClientRect();
    const dialogue = document.querySelector('.ludory-narrative__panel > p');
    const actions = [...document.querySelectorAll('.ludory-narrative__actions button')]
      .filter(button => button.getClientRects().length).map(button => button.getBoundingClientRect());
    const chromeButtons = [...document.querySelectorAll('.reader-chrome button')]
      .filter(button => button.getClientRects().length).map(button => button.getBoundingClientRect());
    return { width: innerWidth, height: innerHeight, scrollWidth: document.documentElement.scrollWidth,
      reader: reader && { top: reader.top, bottom: reader.bottom, left: reader.left, right: reader.right },
      stage: stage && { top: stage.top, bottom: stage.bottom, left: stage.left, right: stage.right },
      menu: menu && { left: menu.left, right: menu.right, top: menu.top, bottom: menu.bottom },
      toolbar: toolbar && { left: toolbar.left, right: toolbar.right, top: toolbar.top, bottom: toolbar.bottom },
      panelScrollable: panelElement ? panelElement.scrollHeight > panelElement.clientHeight + 1 : false,
      font: dialogue ? parseFloat(getComputedStyle(dialogue).fontSize) : null,
      panel: panel && { left: panel.left, right: panel.right, top: panel.top, bottom: panel.bottom },
      actions: actions.map(box => ({ top: box.top, bottom: box.bottom, height: box.height })),
      chromeButtons: chromeButtons.map(box => ({ top: box.top, bottom: box.bottom, height: box.height })) };
  });
  assert.ok(geometry.panel, `${label}: visible narrative panel missing`);
  assert.ok(geometry.scrollWidth <= geometry.width + 2, `${label}: horizontal overflow: ${JSON.stringify(geometry)}`);
  assert.ok(geometry.panel.left >= -2 && geometry.panel.right <= geometry.width + 2,
    `${label}: narrative panel clipped horizontally: ${JSON.stringify(geometry)}`);
  assert.ok(geometry.panel.bottom > 0 && geometry.panel.top < geometry.height,
    `${label}: narrative panel out of viewport: ${JSON.stringify(geometry)}`);
  if (geometry.menu) assert.ok(geometry.menu.left <= 18,
    `${label}: menu must remain in the original top-left hierarchy: ${JSON.stringify(geometry)}`);
  if (geometry.toolbar) assert.ok(geometry.toolbar.right >= geometry.width - 18,
    `${label}: runtime toolbar must stay in the secondary top-right position: ${JSON.stringify(geometry)}`);
  if (geometry.width <= 680 && geometry.menu && geometry.toolbar) {
    assert.ok(Math.abs(geometry.menu.top - geometry.toolbar.top) <= 2,
      `${label}: mobile navigation must share one horizontal row: ${JSON.stringify(geometry)}`);
    assert.ok(geometry.menu.right + 4 <= geometry.toolbar.left,
      `${label}: mobile navigation controls overlap: ${JSON.stringify(geometry)}`);
  }
  for (const [name, box] of [['reader', geometry.reader], ['stage', geometry.stage]]) {
    assert.ok(box && Math.abs(box.top) <= 2 && Math.abs(box.left) <= 2 &&
      Math.abs(box.right - geometry.width) <= 2 && Math.abs(box.bottom - geometry.height) <= 2,
    `${label}: ${name} must fill the screen: ${JSON.stringify(geometry)}`);
  }
  assert.ok(Math.abs(geometry.panel.bottom - geometry.height) <= 2,
    `${label}: dialogue must anchor to the bottom: ${JSON.stringify(geometry)}`);
  assert.ok(geometry.font === null || geometry.font >= 16,
    `${label}: dialogue text too small: ${JSON.stringify(geometry)}`);
  for (const box of [...geometry.actions, ...geometry.chromeButtons]) {
    assert.ok(box.height >= 44, `${label}: touch target too small: ${JSON.stringify(box)}`);
    const inViewport = box.top >= -2 && box.bottom <= geometry.height + 2;
    assert.ok(inViewport || geometry.panelScrollable,
      `${label}: touch target outside viewport without a scrollable dialogue: ${JSON.stringify(geometry)}`);
  }
  if (geometry.panelScrollable && geometry.actions.some(box => box.bottom > geometry.height + 2)) {
    const panelLocator = page.locator('.ludory-narrative__panel');
    const actionLocator = page.locator('.ludory-narrative__actions button').last();
    await actionLocator.scrollIntoViewIfNeeded();
    const action = await actionLocator.boundingBox();
    assert.ok(action && action.y >= -2 && action.y + action.height <= geometry.height + 2,
      `${label}: scrollable dialogue action cannot be brought into viewport: ${JSON.stringify(action)}`);
    await panelLocator.evaluate(panelElement => { panelElement.scrollTop = 0; });
  }
  const next = page.locator('button[data-action^="narrative:next:"]');
  if (await next.count()) assert.equal(await next.isVisible(), false, `${label}: Далее must not be visible`);
  const readerLines = await page.locator('.ludory-narrative__panel').evaluate(element => {
    const p = [...element.children].find(child => child.tagName === 'P' && !child.className);
    if (!p || !element.dataset.readerPageCount) return null;
    const lineHeight = parseFloat(getComputedStyle(p).lineHeight);
    return { lineHeight, height: p.getBoundingClientRect().height };
  });
  if (readerLines) assert.ok(readerLines.height <= readerLines.lineHeight * 5 + 2,
    `${label}: prose exceeds five rendered lines: ${JSON.stringify(readerLines)}`);
}

async function assertShortReaderPages(page, label, originalText) {
  const panel = page.locator('.ludory-narrative__panel');
  const originalBeat = await panel.getAttribute('data-beat-id');
  const initial = await panel.evaluate(element => {
    const p = [...element.children].find(child => child.tagName === 'P' && !child.className);
    const lineHeight = p ? parseFloat(getComputedStyle(p).lineHeight) : 0;
    return { count: Number(element.dataset.readerPageCount), lineHeight, height: p?.getBoundingClientRect().height };
  });
  assert.ok(initial.count > 1, `${label}: expected multiple short pages for a long beat`);
  assert.ok(initial.height <= initial.lineHeight * 5 + 2,
    `${label}: prose occupies more than five lines: ${JSON.stringify(initial)}`);
  const fragments = [];
  let finalPageCount = initial.count;
  // Font readiness and a journal round-trip may reflow the same native beat.
  // Use live pagination metadata rather than assuming the initial page count is fixed.
  for (let index = 0; index < 100; index++) {
    const position = await panel.evaluate(element => ({
      page: Number(element.dataset.readerPage),
      count: Number(element.dataset.readerPageCount),
    }));
    assert.equal(position.page, index + 1, `${label}: reader page was skipped or repeated`);
    assert.ok(position.count >= position.page, `${label}: invalid live page count ${JSON.stringify(position)}`);
    finalPageCount = position.count;
    const current = await panel.locator(':scope > p:not([class])').textContent();
    fragments.push(current);
    const lines = await panel.locator(':scope > p:not([class])').evaluate(p => ({
      height: p.getBoundingClientRect().height, lineHeight: parseFloat(getComputedStyle(p).lineHeight),
    }));
    assert.ok(lines.height <= lines.lineHeight * 5 + 2,
      `${label}: page ${index + 1} exceeds five lines: ${JSON.stringify(lines)}`);
    if (position.page < position.count) {
      await panel.locator(':scope > p:not([class])').click();
      assert.equal(await panel.getAttribute('data-beat-id'), originalBeat, `${label}: tap skipped the native beat`);
      assert.equal(Number(await panel.getAttribute('data-reader-page')), index + 2,
        `${label}: text tap did not advance exactly one local page`);
      if (index === 0) {
        const nativeBack = panel.locator('button[data-action="narrative:back"]');
        const localBack = panel.locator('button[data-reader-local-back]');
        assert.ok(await nativeBack.count() || await localBack.count(),
          `${label}: a second local page must offer Back even after Save→Reload`);
        const journal = panel.locator('button[data-ui="journal"]');
        await journal.click();
        assert.equal(await panel.locator('.ludory-narrative__journal').count(), 1,
          `${label}: journal did not open`);
        await panel.locator('button[data-action="narrative:back"], button[data-reader-local-back]').click();
        assert.equal(await panel.locator('.ludory-narrative__journal').count(), 0,
          `${label}: local Back must close the journal`);
        assert.equal(Number(await panel.getAttribute('data-reader-page')), 1,
          `${label}: journal Back must return one local page without native traversal`);
        await panel.locator(':scope > p:not([class])').click();
        assert.equal(Number(await panel.getAttribute('data-reader-page')), 2,
          `${label}: reader should resume the same fragment after journal Back`);
      }
    } else {
      break;
    }
    assert.ok(index < 99, `${label}: pagination did not reach its final page`);
  }
  assert.equal(fragments.length, finalPageCount, `${label}: not all live reader pages were visited`);
  assert.equal(fragments.join(''), originalText, `${label}: lost or duplicated authored characters`);
  if (finalPageCount > 1) {
    const back = panel.locator('button[data-action="narrative:back"], button[data-reader-local-back]');
    assert.ok(await back.count(), `${label}: reader Back not available`);
    await back.click();
    assert.equal(await panel.getAttribute('data-beat-id'), originalBeat,
      `${label}: Back unexpectedly changed the native beat`);
    assert.equal(Number(await panel.getAttribute('data-reader-page')), finalPageCount - 1,
      `${label}: Back did not return to the preceding local page`);
    await panel.locator(':scope > p:not([class])').click();
    assert.equal(Number(await panel.getAttribute('data-reader-page')), finalPageCount,
      `${label}: after Back, text tap did not restore the last page`);
  }
  const lastStep = await currentReaderStep(page);
  await panel.locator(':scope > p:not([class])').click();
  await waitForReaderStepChange(page, lastStep);
  assert.notEqual(await panel.getAttribute('data-beat-id'), originalBeat,
    `${label}: final text tap did not dispatch native Next`);
  // Journal open on the following native beat must not swallow pending native Back.
  const followingBeat = await panel.getAttribute('data-beat-id');
  const nativeBack = panel.locator('button[data-action="narrative:back"]');
  if (await nativeBack.count()) {
    await panel.locator('button[data-ui="journal"]').click();
    await panel.locator('button[data-action="narrative:back"]').click();
    await panel.locator('button[data-ui="journal"]').click();
    assert.equal(await panel.getAttribute('data-beat-id'), originalBeat,
      `${label}: journal native Back did not return to the previous dialogue`);
    assert.equal(await panel.getAttribute('data-reader-page'), await panel.getAttribute('data-reader-page-count'),
      `${label}: journal native Back should reveal the last local page`);
    await panel.locator(':scope > p:not([class])').click();
    await page.waitForFunction(expected => document.querySelector('.ludory-narrative__panel')?.dataset.beatId === expected,
      followingBeat, { timeout: 5000 });
  }
}

async function captureMobileViewports(page, prefix, beatId, variantId, label, mediaId) {
  const originalViewport = page.viewportSize();
  for (const viewport of [{ width: 320, height: 700 }, { width: 390, height: 844 }, { width: 430, height: 932 }]) {
    if (process.env.M4_BROWSER_DEBUG) console.log(`M4_BROWSER_CAPTURE: ${prefix} ${viewport.width}x${viewport.height}`);
    await page.setViewportSize(viewport);
    await page.evaluate(() => new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
    await assertPilotCue(page, beatId, variantId, `${label} ${viewport.width}x${viewport.height}`, mediaId);
    await page.screenshot({ path: join(evidenceDir, `${prefix}-${viewport.width}x${viewport.height}.png`), fullPage: true });
  }
  if (originalViewport) await page.setViewportSize(originalViewport);
}

async function assertResponsiveSourceSwitch(page, mediaId, label) {
  const desktopFile = {
    's38-alice-nick-camera-free-square-bench': 'vis-s38-alice-nick-camera-free-square-bench.png',
    's39-damir-invites-alice-to-buy-bread': 'vis-s39-damir-invites-alice-to-buy-bread.png',
    's39-alice-damir-musical-postcard-shop': 'vis-s39-alice-damir-musical-postcard-shop.png',
    'damir-coffee-cg': 'vis-s03-damir.png',
    's07-kitchen-pasta': 'vis-s07-kitchen-pasta.png',
    's07-kitchen-cards': 'vis-s07-kitchen-cards.png',
    's26-eric-choice': 'vis-s26-eric-choice.png',
      's26-eric-car-conversation': 'vis-s26-eric-car-conversation.png',
    's26-nick-choice': 'vis-s26-nick-choice.png',
      's26-nick-steps-conversation': 'vis-s26-nick-steps-conversation.png',
      's26-damir-entrance-conversation': 'vis-s26-damir-entrance-conversation.png',
    's26-damir-choice': 'vis-s26-damir-choice.png',
    's26-alice-choice': 'vis-s26-alice-choice.png',
      's26-alice-group-decision': 'vis-s26-alice-group-decision.png',
    's38-alice-nick-ordinary-day': 'vis-s38-alice-nick-ordinary-day.png',
    's39-alice-damir-cafe': 'vis-s39-alice-damir-cafe.png',
    's39-alice-damir-cafe-walk': 'vis-s39-alice-damir-cafe-walk.png',
  }[mediaId];
  // Unpaired original WebPs use desktop sources at every viewport; decoded media
  // is independently checked by captureMobileViewports().
  if (!desktopFile) return;
  const portraitFile = mobileCgSources.get(mediaId) || desktopFile;
  for (const [viewport, expected] of [
    [{ width: 390, height: 844 }, portraitFile],
    [{ width: 1440, height: 900 }, desktopFile],
    [{ width: 390, height: 844 }, portraitFile],
  ]) {
    if (process.env.M4_BROWSER_DEBUG) console.log(`M4_BROWSER_RESIZE: ${label} ${viewport.width}x${viewport.height}`);
    await page.setViewportSize(viewport);
    await page.waitForFunction(file => document.querySelector('.ludory-narrative__stage img')?.src.endsWith(`/assets/${file}`), expected,
      { timeout: 5000 });
  }
  assert.equal(await page.locator('.ludory-narrative__stage').getAttribute('data-original-cg-source-mode'),
    mobileCgSources.has(mediaId) ? 'portrait' : 'desktop-fallback', `${label}: final responsive source mode`);
}


/**
 * Use a real native Save at the pre-route decision as the snapshot for
 * subsequent browser scenarios. This is Playwright storage-state cloning,
 * not a forged narrative state or a shortcut around the actual game runtime.
 */
async function createPageFromCheckpoint(browser, name, viewport, checkpoint, beatId) {
  assert.ok(checkpoint, name + ': missing native pre-route save');
  const context = await browser.newContext({
    viewport, deviceScaleFactor: 1, reducedMotion: 'reduce', storageState: checkpoint,
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'networkidle' });
    await page.locator('#original-home').waitFor();
    assert.equal(await page.locator('#status').textContent(), 'Сохранение восстановлено',
      name + ': narrative checkpoint was not restored');
    assert.equal(await page.locator('#original-home').isVisible(), true);
    await page.locator('[data-ui="continue-story"]').click();
    const panel = page.locator('.ludory-narrative__panel');
    await panel.waitFor();
    assert.equal(await panel.getAttribute('data-beat-id'), beatId,
      name + ': checkpoint loaded at wrong narrative position');
    return { context, page, errors };
  } catch (error) {
    await context.close();
    throw error;
  }
}

async function createPage(browser, name, viewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'networkidle' });
  const originalMenu = page.locator('#original-home');
  await originalMenu.waitFor();
  assert.equal(await originalMenu.isVisible(), true, `${name}: original title menu missing`);
  assert.equal(await page.locator('#game').getAttribute('inert'), '', `${name}: story must be inert behind menu`);
  assert.equal(await originalMenu.locator('.original-home__kicker').textContent(), 'РОМАНТИЧЕСКАЯ ИСТОРИЯ · ИСЛАНДИЯ');
  assert.equal(await originalMenu.locator('.original-home__summary').textContent(),
    'Три недели дороги. Три возможные истории любви. И возможность выбрать себя.');
  assert.equal(await originalMenu.locator('[data-ui="continue-story"]').textContent(), 'Новая игра');
  assert.deepEqual(await originalMenu.locator('.original-home__secondary button').allTextContents(), ['Начать заново', 'Настройки']);
  const cover = await originalMenu.evaluate(async menu => {
    const background = getComputedStyle(menu).backgroundImage;
    const candidate = background.match(/url\(["']?([^"')]+)["']?\)/)?.[1];
    if (!candidate) return { background, loaded: false };
    const image = new Image();
    image.src = candidate;
    try { await image.decode(); } catch { return { background, loaded: false }; }
    return { background, loaded: image.naturalWidth === 1920 && image.naturalHeight === 900 };
  });
  assert.equal(cover.loaded, true, `${name}: original menu cover missing or undecodable: ${cover.background}`);
  assert.match(cover.background, /kiss-at-the-edge-cover\.png/, `${name}: low-quality WebP is still used for the menu`);
  const typography = await originalMenu.evaluate(async menu => {
    await document.fonts.ready;
    const title = getComputedStyle(menu.querySelector('h1')).fontFamily;
    const summary = getComputedStyle(menu.querySelector('.original-home__summary')).fontFamily;
    const actions = getComputedStyle(menu.querySelector('.original-home__primary')).fontFamily;
    const sourceFonts = [...document.fonts].filter(face =>
      ['Cinematic Cormorant', 'Cinematic Manrope'].includes(face.family));
    return { title, summary, actions, fonts: sourceFonts.map(({ family, status }) => ({ family, status })) };
  });
  assert.match(typography.title, /Cinematic Cormorant/, `${name}: source display face missing`);
  assert.match(typography.summary, /Cinematic Manrope/, `${name}: source body face missing`);
  assert.match(typography.actions, /Cinematic Manrope/, `${name}: source button face missing`);
  for (const family of ['Cinematic Cormorant', 'Cinematic Manrope']) {
    assert.ok(typography.fonts.some(face => face.family === family && face.status === 'loaded'),
      `${name}: local font ${family} not loaded: ${JSON.stringify(typography)}`);
  }
  const menuBounds = await originalMenu.locator('[data-ui="continue-story"]').boundingBox();
  assert.ok(menuBounds && menuBounds.y >= 0 && menuBounds.y + menuBounds.height <= viewport.height,
    `${name}: Continue menu action not visible on screen`);
  await page.screenshot({ path: join(evidenceDir, `${name}-menu.png`), fullPage: true });
  await originalMenu.locator('[data-ui="continue-story"]').click();
  assert.equal(await originalMenu.isVisible(), false, `${name}: reader did not open`);
  try {
    await page.locator('.ludory-narrative__panel').waitFor();
  } catch (error) {
    const diagnostic = await page.evaluate(() => ({
      status: document.querySelector('#status')?.textContent,
      gameText: document.querySelector('#game')?.textContent,
      gameHtml: document.querySelector('#game')?.innerHTML.slice(0, 500),
      menuHidden: document.querySelector('#original-home')?.hidden,
    }));
    console.error(`M4_BROWSER_STARTUP_DIAGNOSTIC: ${JSON.stringify(diagnostic)}`);
    throw new Error(`${error.message}; startup diagnostic: ${JSON.stringify(diagnostic)}`, { cause: error });
  }
  const storyFont = await page.locator('.ludory-narrative__panel > p').first().evaluate(el => getComputedStyle(el).fontFamily);
  assert.match(storyFont, /Cinematic Manrope/, `${name}: original narrative typeface missing`);
  assert.equal(await page.locator('.reader-chrome button:visible').count(), 1,
    `${name}: reading HUD must expose only Menu (native utilities belong in settings)`);
  await page.waitForFunction(() => document.querySelector('#status')?.textContent === 'История запущена');
  assert.match(await page.title(), /Поцелуй на краю света/);
  assert.equal(await page.locator('.ludory-narrative__panel').getAttribute('data-scene-id'), 's01-airport');
  assert.equal(await page.locator('.ludory-narrative__panel').getAttribute('aria-label'), 'История');
  assert.equal(await page.locator('.ludory-narrative__panel h2')
    .filter({ hasText: /^s\d{2}-/ }).count(), 0, `${name}: raw scene ID visible as heading`);
  assert.equal(await page.locator('.ludory-narrative').getAttribute('data-visual'), 'true');
  await assertPilotCue(page, 's01-airport-01', 'opening',
    `${name}: full character opening artwork`, 's01-alice-carousel-phone');
  await assertViewport(page, name);
  await page.screenshot({ path: join(evidenceDir, `${name}-start.png`), fullPage: true });
  return { context, page, errors };
}

async function verifyStageNavigation(page, label) {
  const panel = page.locator('.ludory-narrative__panel');
  const first = await currentReaderStep(page);
  await page.mouse.move(35, 175);
  await page.mouse.down();
  await page.mouse.move(210, 240, { steps: 8 });
  await page.waitForTimeout(450); // Long drag: the suppression must last until pointer release.
  await page.mouse.up();
  assert.equal(await currentReaderStep(page), first, `${label}: long drag advanced the narrative`);
  await page.waitForTimeout(360); // A subsequent deliberate tap must not be mistaken for that drag.
  // Both the prose itself and the image area are valid tap targets.
  await panel.locator(':scope > p:not([class])').click();
  await waitForReaderStepChange(page, first);
  const proseStep = await currentReaderStep(page);
  await page.locator('.ludory-narrative').click({ position: { x: 180, y: 190 } });
  await waitForReaderStepChange(page, proseStep);
  const second = await currentReaderStep(page);
  await panel.focus();
  await page.keyboard.press('ArrowRight');
  await waitForReaderStepChange(page, second);
  const third = await currentReaderStep(page);
  assert.notEqual(third, first, `${label}: keyboard did not advance`);
  await panel.focus();
  await page.keyboard.press('Space');
  await waitForReaderStepChange(page, third);
  const fourth = await currentReaderStep(page);
  await panel.focus();
  await page.keyboard.press('Enter');
  await waitForReaderStepChange(page, fourth);
  const previous = await currentReaderStep(page);
  await page.locator('[data-ui="open-menu"]').click();
  assert.equal(await page.locator('#original-home').isVisible(), true, `${label}: menu cannot reopen`);
  await page.locator('[data-ui="continue-story"]').click();
  assert.equal(await currentReaderStep(page), previous, `${label}: menu must not consume a reader page`);
}

async function openReaderSettings(page) {
  await page.locator('[data-ui="open-menu"]').click();
  if (!(await page.locator('[data-ui="settings-panel"]').isVisible())) {
    await page.locator('[data-ui="settings"]').click();
  }
}

async function captureSourceArtEvidence() {
  // Source-byte evidence for the independent S03/S38/S39 art review.
  // Do not derive future CGs from resized browser screenshots.
  const rawFiles = [
    'vis-s03-damir-portrait-v2.png',
    'vis-s38-alice-nick-ordinary-day-portrait-v2.png',
    'vis-s39-alice-damir-cafe-portrait-v2.png',
  ];
  const target = join(evidenceDir, 'source-art');
  await mkdir(target, { recursive: true });
  for (const filename of rawFiles) {
    await copyFile(join(gameRoot, 'assets', filename), join(target, filename));
  }
}

async function main() {
  await mkdir(evidenceDir, { recursive: true });
  const args = process.argv.slice(2);
  assert.ok(args.length === 0 || (args.length === 1 && args[0] === '--smoke'),
    'Usage: m4-browser-qa.mjs [--smoke]');
  const smoke = args[0] === '--smoke';
  if (!smoke) await captureSourceArtEvidence();
  await new Promise((fulfill, reject) => server.listen(0, '127.0.0.1', error => error ? reject(error) : fulfill()));
  let browser;
  try {
    browser = await chromium.launch({ headless: true,
      ...(process.env.M4_BROWSER_CHROMIUM_PATH ? { executablePath: process.env.M4_BROWSER_CHROMIUM_PATH } : {}) });
    const mobile = await createPage(browser, 'mobile-390x844', { width: 390, height: 844 });
    try {
      await verifyStageNavigation(mobile.page, 'mobile');
      await openReaderSettings(mobile.page);
      await mobile.page.locator('#language').click();
      assert.equal(await mobile.page.locator('#save').textContent(), 'Save');
      assert.equal(await mobile.page.locator('html').getAttribute('lang'), 'en');
      assert.equal(await mobile.page.locator('.ludory-narrative__panel').getAttribute('aria-label'), 'Narrative');
      await mobile.page.locator('#language').click();
      await mobile.page.locator('[data-ui="continue-story"]').click();
      await advanceToSeatChoice(mobile.page);
      const choiceBeat = await mobile.page.locator('.ludory-narrative__panel').getAttribute('data-beat-id');
      await mobile.page.locator('.ludory-narrative').click({ position: { x: 180, y: 190 } });
      assert.equal(await mobile.page.locator('.ludory-narrative__panel').getAttribute('data-beat-id'), choiceBeat,
        'stage tap must not skip a choice');
      await mobile.page.screenshot({ path: join(evidenceDir, 'mobile-seat-choice.png'), fullPage: true });
      await mobile.page.locator('button[data-action="narrative:choose:s01-seat-choice:front-eric"]').click();
      await mobile.page.waitForFunction(() => document.querySelector('.ludory-narrative__panel')?.dataset.sceneId === 's01-eric');
      await assertPilotCue(mobile.page, 's01-eric-01', 'car-eric', 'mobile S01 car with Eric', 's01-alice-eric-front-seat');
      await mobile.page.locator('button[data-action="narrative:back"]').click();
      await mobile.page.locator('button[data-action="narrative:choose:s01-seat-choice:back-nick"]').waitFor();
      await mobile.page.locator('button[data-action="narrative:choose:s01-seat-choice:back-nick"]').click();
      await mobile.page.waitForFunction(() => document.querySelector('.ludory-narrative__panel')?.dataset.sceneId === 's01-nick');
      await assertPilotCue(mobile.page, 's01-nick-01', 'car-nick', 'mobile S01 car with Nick', 's01-alice-nick-back-seat');
      await openReaderSettings(mobile.page);
      await mobile.page.locator('#save').click();
      await mobile.page.waitForFunction(() => document.querySelector('#status')?.textContent === 'Сохранено');
      assert.equal(await mobile.page.locator('[data-ui="continue-story"]').textContent(), 'Продолжить чтение',
        'a successful native Save must update the visible primary action without a reload');
      const savedBeat = await mobile.page.locator('.ludory-narrative__panel').getAttribute('data-beat-id');
      await mobile.page.reload({ waitUntil: 'networkidle' });
      await mobile.page.waitForFunction(() => document.querySelector('#status')?.textContent === 'Сохранение восстановлено');
      assert.equal(await mobile.page.locator('[data-ui="continue-story"]').textContent(), 'Продолжить чтение',
        'the menu must reflect the validated restored runtime state before opening the reader');
      await mobile.page.locator('[data-ui="continue-story"]').click();
      assert.equal(await mobile.page.locator('.ludory-narrative__panel').getAttribute('data-beat-id'), savedBeat);
      await assertViewport(mobile.page, 'mobile-restored');
      await mobile.page.screenshot({ path: join(evidenceDir, 'mobile-restored-nick.png'), fullPage: true });
      if (smoke) {
        assert.deepEqual(mobile.errors, [], 'mobile draft smoke JS errors');
        const preview = await createPage(browser, 'desktop-smoke-1440x900', { width: 1440, height: 900 });
        try {
          await verifyStageNavigation(preview.page, 'desktop draft smoke');
          assert.deepEqual(preview.errors, [], 'desktop draft smoke JS errors');
        } finally { await preview.context.close(); }
        console.log('M4_BROWSER_SMOKE_PASS: mobile/desktop, early choices, Back and Save/Reload; not full QA');
        return;
      }
      await advanceToBeat(mobile.page, 's02-road-32');
      await assertPilotCue(mobile.page, 's02-road-32', 'roadside-cafe', 'mobile S02 café', 's02-alice-calls-editor-at-cafe');
      await mobile.page.screenshot({ path: join(evidenceDir, 'mobile-s02-cafe.png'), fullPage: true });
      await advanceToBeat(mobile.page, 's03-editorial-01');
      await assertPilotCue(mobile.page, 's03-editorial-01', 'editor-call', 'mobile S03 guesthouse', 'guesthouse-morning');
      await mobile.page.screenshot({ path: join(evidenceDir, 'mobile-s03-guesthouse.png'), fullPage: true });
      await advanceToBeat(mobile.page, 's03-coffee-01');
      await assertPilotCue(mobile.page, 's03-coffee-01', 'damir-enters', 'mobile S03 Damir CG', 'damir-coffee-cg');
      await captureMobileViewports(mobile.page, 'mobile-s03-damir', 's03-coffee-01', 'damir-enters', 'mobile S03 Damir CG', 'damir-coffee-cg');
      await advanceToBeat(mobile.page, 's07-common-a-01');
      await assertPilotCue(mobile.page, 's07-common-a-01', 'visual-s07-kitchen-pasta-1', 'mobile S07 pasta', 's07-kitchen-pasta');
      await captureMobileViewports(mobile.page, 'mobile-s07-kitchen-pasta', 's07-common-a-01', 'visual-s07-kitchen-pasta-1', 'mobile S07 pasta', 's07-kitchen-pasta');
      // S18-common-01 explicitly takes place in Alice's own room; not at breakfast.
      await advanceToBeat(mobile.page, 's18-common-01');
      await assertPilotCue(mobile.page, 's18-common-01', 'visual-s18-hofn-breakfast-morning-1', 'mobile S18 private reflection in room', 's21-alice-hofn-room');
      await mobile.page.screenshot({ path: join(evidenceDir, 'mobile-s18-day-ten-morning.png'), fullPage: true });
      assert.deepEqual(mobile.errors, [], `mobile JS errors: ${mobile.errors.join('; ')}`);
    } finally { await mobile.context.close(); }

    const desktop = await createPage(browser, 'desktop-1440x900', { width: 1440, height: 900 });
    try {
      await verifyStageNavigation(desktop.page, 'desktop');
      for (const beatId of ['s01-c90-choice','s01-c91-choice']) {
        await advanceToBeat(desktop.page, beatId);
        await assertPilotCue(desktop.page, beatId, 'source-art-continuity', beatId, beatId==='s01-c90-choice'?'s01-alice-nick-suitcase-off-belt':'s01-four-friends-damir-coffee-reunion');
        await desktop.page.screenshot({path:join(evidenceDir,'desktop-'+beatId+'.png'),fullPage:true});
      }
      await advanceToSeatChoice(desktop.page);
      await desktop.page.locator('button[data-action="narrative:choose:s01-seat-choice:back-damir"]').click();
      await desktop.page.waitForFunction(() => document.querySelector('.ludory-narrative__panel')?.dataset.sceneId === 's01-damir');
      await assertPilotCue(desktop.page, 's01-damir-01', 'car-damir', 'desktop S01 car with Damir', 's01-alice-damir-back-seat');
      await assertViewport(desktop.page, 'desktop-damir');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-damir.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's01-common-01');
      await assertPilotCue(desktop.page, 's01-common-01', 'common-road', 'S01 shared road', 's01-road-trip-van-interior');
      await advanceToBeat(desktop.page, 's02-road-01');
      await assertPilotCue(desktop.page, 's02-road-01', 'road-opening', 'S02 road opening', 's01-road-trip-van-interior');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s02-road.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's02-c90-echo-a-01');
      await assertPilotCue(desktop.page, 's02-c90-echo-a-01', 'source-art-continuity', 'S02 delayed S01 response', 's01-road-trip-van-interior');
      await advanceToBeat(desktop.page, 's02-c90-choice');
      await assertPilotCue(desktop.page, 's02-c90-choice', 'original-s02-road-continuity', 'S02 early choice in van', 's02-damir-appointment-in-van');
      await advanceToBeat(desktop.page, 's02-road-32');
      await assertPilotCue(desktop.page, 's02-road-32', 'roadside-cafe', 'S02 roadside cafe', 's02-alice-calls-editor-at-cafe');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s02-cafe.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's02-road-33');
      await assertPilotCue(desktop.page, 's02-road-33', 'roadside-cafe-continuation', 'S02 café continuity', 's02-alice-calls-editor-at-cafe');
      await advanceToBeat(desktop.page, 's02-c91-choice');
      await assertPilotCue(desktop.page, 's02-c91-choice', 'original-s02-cafe-continuity', 'S02 second choice at cafe', 's02-group-interview-at-cafe');
      await desktop.page.screenshot({path:join(evidenceDir,'desktop-s02-c91-choice.png'),fullPage:true});
      for (const beatId of ['s65-c90-choice','s65-c91-choice']) {
        await advanceToBeat(desktop.page, beatId);
        await assertViewport(desktop.page, beatId);
        const options = desktop.page.locator('button[data-action^="narrative:choose:' + beatId + ':"]');
        assert.equal(await options.count(), 2);
        for (const option of await options.all()) assert.ok(await option.isEnabled());
        await desktop.page.screenshot({path:join(evidenceDir,'desktop-'+beatId+'.png'),fullPage:true});
      }
      await advanceToBeat(desktop.page, 's03-editorial-01');
      await assertPilotCue(desktop.page, 's03-editorial-01', 'editor-call', 'S03 editorial call', 'guesthouse-morning');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s03-editorial.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's03-s65-c90-echo-a-01');
      await assertViewport(desktop.page, 'S03 delayed S65 response');
      await desktop.page.screenshot({path:join(evidenceDir,'desktop-s03-s65-echo.png'),fullPage:true});
      await advanceToBeat(desktop.page, 's03-editorial-02');
      await assertPilotCue(desktop.page, 's03-editorial-02', 'guesthouse-morning-continuation', 'S03 morning continuity', 'guesthouse-morning');
      await advanceToBeat(desktop.page, 's03-coffee-01');
      await assertPilotCue(desktop.page, 's03-coffee-01', 'damir-enters', 'S03 Damir coffee', 'damir-coffee-cg');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s03-coffee.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's03-coffee-02');
      await assertPilotCue(desktop.page, 's03-coffee-02', 'damir-coffee-continuation', 'S03 coffee continuity', 'damir-coffee-cg');
      for (const beatId of ['s03-c90-choice','s03-c91-choice']) {
        await advanceToBeat(desktop.page, beatId);
        await assertViewport(desktop.page, beatId);
        const options=desktop.page.locator('button[data-action^="narrative:choose:'+beatId+':"]');
        assert.equal(await options.count(),2);
        for (const option of await options.all()) assert.ok(await option.isEnabled());
        await desktop.page.screenshot({path:join(evidenceDir,'desktop-'+beatId+'.png'),fullPage:true});
      }
      await advanceToBeat(desktop.page, 's07-common-a-01');
      await assertPilotCue(desktop.page, 's07-common-a-01', 'visual-s07-kitchen-pasta-1', 'S07 kitchen pasta', 's07-kitchen-pasta');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s07-kitchen-pasta.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's07-c90-prompt');
      await assertPilotCue(desktop.page, 's07-c90-prompt', 'source-restored-s07-c90',
        'S07 restored kitchen-pasta choice', 's07-kitchen-pasta');
      await advanceToBeat(desktop.page, 's07-common-a-43');
      await assertPilotCue(desktop.page, 's07-common-a-43', 'visual-s07-kitchen-cards-1', 'S07 kitchen cards', 's07-kitchen-cards');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s07-kitchen-cards.png'), fullPage: true });
      await captureMobileViewports(desktop.page, 'mobile-s07-kitchen-cards', 's07-common-a-43', 'visual-s07-kitchen-cards-1', 'mobile S07 kitchen cards', 's07-kitchen-cards');
      await advanceToBeat(desktop.page, 's08-intro-01');
      await advanceToBeat(desktop.page, 's08-s07-c90-echo-a-01');
      await assertPilotCue(desktop.page, 's08-s07-c90-echo-a-01', 'source-restored-s08-echo',
        'S07 decision recalled at S08', 's08-guesthouse-strap');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s08-original-c90-echo.png'), fullPage: true });
      // Decode the actual restored scene artwork in a real browser, not just
      // compare the generated source mapping against an asset manifest.
      await advanceToBeat(desktop.page, 's08-c90-prompt');
      await assertPilotCue(desktop.page, 's08-c90-prompt', 'original-s08-c90-art',
        'S08 original care choice', 's08-guesthouse-strap');
      await advanceToBeat(desktop.page, 's66-c90-prompt');
      await assertPilotCue(desktop.page, 's66-c90-prompt', 'original-s66-c90-art',
        'S66 original greenhouse choice', 's66-greenhouse-team');
      await advanceToBeat(desktop.page, 's09-c90-prompt');
      await assertPilotCue(desktop.page, 's09-c90-prompt', 'original-s09-c90-art',
        'S09 original waterfall choice', 's09-skogafoss-trail');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s09-original-c90-choice.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's10-c90-prompt');
      await assertPilotCue(desktop.page, 's10-c90-prompt', 'restored-s10-c90-original',
        'S10 original radio-song interaction', 's10-vik-road-song');
      await advanceToBeat(desktop.page, 's10-c91-prompt');
      await assertPilotCue(desktop.page, 's10-c91-prompt', 'restored-s10-c91-original',
        'S10 original postcard interaction', 's10-vik-guesthouse-arrival');
      await advanceToBeat(desktop.page, 's11-c90-choice');
      const safetyOriginalChoices = desktop.page.locator(
        'button[data-action^="narrative:choose:s11-c90-choice:"]');
      assert.equal(await safetyOriginalChoices.count(), 2, 'S11 first recovered choice not rendered');
      for (const choice of await safetyOriginalChoices.all()) {
        assert.equal(await choice.isVisible(), true, 'S11 original choice obstructed');
      }
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s11-original-c90-choice.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's12-c90-prompt');
      await assertPilotCue(desktop.page, 's12-c90-prompt', 'source-restored-s12-c90', 'S12 original cafe choice', 's12-vik-cafe-damir');
      await advanceToBeat(desktop.page, 's13-c91-prompt');
      await assertPilotCue(desktop.page, 's13-c91-prompt', 'source-restored-s13-c91', 'S13 original notebook choice', 's13-skaftafell-travelers');
      await advanceToBeat(desktop.page, 's14-c90-prompt');
      await assertPilotCue(desktop.page, 's14-c90-prompt', 'authored-s14-c90-original',
        'S14 original Eric pacing choice', 's14-skaftafell-pace');
      await advanceToBeat(desktop.page, 's14-c91-prompt');
      await assertPilotCue(desktop.page, 's14-c91-prompt', 'authored-s14-c91-original',
        'S14 original Eric conversation choice', 's14-lagoon-road');
      await advanceToBeat(desktop.page, 's15-c90-prompt');
      await assertPilotCue(desktop.page, 's15-c90-prompt', 'authored-s15-c90-original',
        'S15 original Nick consent choice', 's15-lagoon-nick-talk');
      await advanceToBeat(desktop.page, 's15-c91-prompt');
      await assertPilotCue(desktop.page, 's15-c91-prompt', 'authored-s15-c91-original',
        'S15 original private footage choice', 's15-lagoon-nick-talk');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s15-original-choices.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's16-c90-prompt');
      await assertPilotCue(desktop.page, 's16-c90-prompt', 'original-s16-c90-source-art',
        'S16 Damir care source choice', 's16-guesthouse-help');
      await advanceToBeat(desktop.page, 's16-c91-prompt');
      await assertPilotCue(desktop.page, 's16-c91-prompt', 'original-s16-c91-source-art',
        'S16 kitchen source choice', 's16-kitchen-soup');
      await advanceToBeat(desktop.page, 's17-c90-prompt');
      await assertPilotCue(desktop.page, 's17-c90-prompt', 'original-s17-c90-source-art',
        'S17 group dinner original choice', 's17-hofn-guesthouse');
      await advanceToBeat(desktop.page, 's17-c91-prompt');
      await assertPilotCue(desktop.page, 's17-c91-prompt', 'original-s17-c91-source-art',
        'S17 evening self-choice', 's17-hofn-guesthouse');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s17-original-choices.png'), fullPage: true });
      // The restored harbour choices occur before the next morning.
      await advanceToBeat(desktop.page, 's18-c90-prompt');
      await assertPilotCue(desktop.page, 's18-c90-prompt', 'source-original-s18-c90-art',
        'Original S18 Eric reflective choice', 's18-hofn-harbour');
      await advanceToBeat(desktop.page, 's18-c91-prompt');
      await assertPilotCue(desktop.page, 's18-c91-prompt', 'source-original-s18-c91-art',
        'Original S18 Eric walking choice', 's18-hofn-harbour');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s18-restored-choices.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's18-common-01');
      await assertPilotCue(desktop.page, 's18-common-01', 'visual-s18-hofn-breakfast-morning-1', 'S18 private reflection in room', 's21-alice-hofn-room');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s18-day-ten-morning.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's18-common-02');
      await assertPilotCue(desktop.page, 's18-common-02', 'visual-s18-hofn-room-morning-1', 'S18 morning room', 's18-hofn-room-morning');
      await advanceToBeat(desktop.page, 's18-common-04');
      await assertPilotCue(desktop.page, 's18-common-04', 'visual-s18-hofn-breakfast-group-1', 'S18 breakfast group', 's18-hofn-breakfast-group');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s18-breakfast-group.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's22-intro-01');
      await advanceToBeat(desktop.page, 's22-s17-c90-echo-a-01');
      assert.equal(await desktop.page.locator('.ludory-narrative__panel').getAttribute('data-beat-id'),
        's22-s17-c90-echo-a-01', 'Original S17 choice A must echo at S22 before weather repair');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s22-s17-delayed-source-echo.png'), fullPage: true });
      // Real player controls are mandatory: render both source answers at
      // each of the newly restored S22/S23 choices, in narrative order.
      for (const beatId of ['s22-c90-choice', 's22-c91-choice',
        's23-c90-choice', 's23-c91-choice', 's24-c90-choice', 's24-c91-choice',
        's25-c90-choice', 's25-c91-choice', 's58-c90-choice', 's58-c91-choice']) {
        if (beatId === 's23-c90-choice') {
          await advanceToBeat(desktop.page, 's23-intro-01');
          await assertPilotCue(desktop.page, 's23-intro-01',
            'visual-s23-eric-harbor-plan-1',
            'S23 original Eric harbor artwork', 's23-eric-harbor-plan');
        }
        await advanceToBeat(desktop.page, beatId);
        const visibleChoices = desktop.page.locator(
          'button[data-action^="narrative:choose:' + beatId + ':"]');
        assert.equal(await visibleChoices.count(), 2, beatId + ': original two options lost');
        for (const choice of await visibleChoices.all()) {
          assert.equal(await choice.isVisible(), true, beatId + ': hidden source option');
          assert.equal(await choice.isEnabled(), true, beatId + ': disabled source option');
        }
        await desktop.page.screenshot({
          path: join(evidenceDir, 'desktop-' + beatId + '.png'), fullPage: true,
        });
      }
      await advanceToBeat(desktop.page, 's26-intro-01');
      await assertPilotCue(desktop.page, 's26-intro-01', 'visual-s26-eastfjords-guesthouse-courtyard-1', 'S26 guesthouse courtyard', 's26-eastfjords-guesthouse-courtyard');
      await advanceToBeat(desktop.page, 's26-intro-03');
      await assertPilotCue(desktop.page, 's26-intro-03', 'visual-s26-eastfjords-courtyard-group-1', 'S26 courtyard group', 's26-eastfjords-courtyard-group');
      await advanceToBeat(desktop.page, 's26-c90-choice');
      const beforeLock = desktop.page.locator('button[data-action^="narrative:choose:s26-c90-choice:"]');
      assert.equal(await beforeLock.count(), 2);
      for (const choice of await beforeLock.all()) {
        assert.equal(await choice.isVisible(), true);
        assert.equal(await choice.isEnabled(), true);
      }
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s26-c90-before-lock.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's26-choice-eric-01');
      await assertPilotCue(desktop.page, 's26-choice-eric-01', 'visual-s26-eric-choice-1', 'S26 Eric route', 's26-eric-car-conversation');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s26-eric.png'), fullPage: true });
      await captureMobileViewports(desktop.page, 'mobile-s26-choice-eric', 's26-choice-eric-01', 'visual-s26-eric-choice-1', 'mobile S26 Eric route', 's26-eric-car-conversation');
      await desktop.page.setViewportSize({ width: 1440, height: 900 });
      for (const beatId of ['s26-c91-choice', 's27-s26-c90-echo-a-01', 's27-c90-choice', 's59-c90-choice', 's28-c90-choice', 's49-c90-choice', 's32-c90-choice', 's50-c90-choice', 's36-c90-choice', 's37-s32-c90-echo-a-01', 's37-c90-choice', 's51-c90-choice', 's60-c90-choice', 's41-c90-choice', 's42-c90-choice', 's48-c90-choice']) {
        await advanceToBeat(desktop.page, beatId);
        if (beatId.endsWith('-choice')) {
          const options = desktop.page.locator('button[data-action^="narrative:choose:' + beatId + ':"]');
          assert.equal(await options.count(), 2, beatId);
          for (const option of await options.all()) {
            assert.equal(await option.isVisible(), true, beatId);
            assert.equal(await option.isEnabled(), true, beatId);
          }
        }
        await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-' + beatId + '.png'), fullPage: true });
      }
      await advanceToBeat(desktop.page, 's48-common-01');
      await assertPilotCue(desktop.page, 's48-common-01', 'visual-s48-guesthouse-exit-group-1', 'S48 departure morning', 's48-guesthouse-exit-group');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s48-departure.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's44-c90-choice');
      await assertViewport(desktop.page, 'S44 original C90');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s44-c90-choice.png'), fullPage: true });
      await advanceToBeat(desktop.page, 's44-common-01');
      await assertPilotCue(desktop.page, 's44-common-01', 'visual-s44-eric-epilogue-month-later-1', 'S44 month-later epilogue', 's44-eric-epilogue-month-later');
      await desktop.page.screenshot({ path: join(evidenceDir, 'desktop-s44-epilogue.png'), fullPage: true });
      // A new story must use the one native restart handler and explicitly clear the save.
      await desktop.page.locator('[data-ui="open-menu"]').click();
      desktop.page.once('dialog', dialog => dialog.accept());
      await desktop.page.locator('[data-ui="new-story"]').click();
      await desktop.page.waitForFunction(() => document.querySelector('.ludory-narrative__panel')?.dataset.beatId === 's01-airport-01' &&
        document.querySelector('#original-home')?.hidden === false, undefined, { timeout: 10000 });
      await desktop.page.locator('[data-ui="continue-story"]').click();
      assert.equal(await desktop.page.locator('.ludory-narrative__panel').getAttribute('data-beat-id'), 's01-airport-01',
        'explicit New Story must restart the native graph from S01');
      assert.deepEqual(desktop.errors, [], `desktop JS errors: ${desktop.errors.join('; ')}`);
    } finally { await desktop.context.close(); }

    const specialRoutes = [
      ['s04-intro-05', 0, new Map(),
        'source-art-thingvellir-trail', 'original S04 Þingvellir image', 's04-thingvellir-trail'],
      ['s09-intro-09', 0, new Map(),
        'source-art-skogafoss-trail', 'original S09 Skógafoss image', 's09-skogafoss-trail'],
      ['s13-intro-13', 0, new Map(),
        'source-restored-skaftafell-notebook', 'original S13 Skaftafell CG', 's13-skaftafell-travelers'],
      ['s15-intro-06', 0, new Map(),
        'source-restored-jokulsarlon-lagoon', 'original S15 Jökulsárlón background', 's15-jokulsarlon-lagoon'],
      ['s18-intro-06', 0, new Map(),
        'source-restored-hofn-lighthouse', 'original S18 Höfn harbor', 's18-hofn-harbour'],
      ['s18-intro-36', 0, new Map(),
        'source-restored-hofn-dance', 'original S18 Höfn dance', 's18-hofn-dance-lights'],
      // Four real native S17 branches; each starts from the verified S17 save.
      // Verify the original media is decoded in the restored C90 player choice.
      ['s19-c90-prompt', 1, new Map(),
        'source-original-s19-c90-art', 'original S19 camera-free pool CG', 's19-hofn-pool-camera-free'],
      ['s20-c90-prompt', 2, new Map(),
        'source-original-s20-c90-art', 'original S20 Hofn street shopping choice', 's61-hofn-streets'],
      ['s21-c90-prompt', 3, new Map(),
        'source-original-s21-c90-art', 'original S21 Alice independent choice', 's21-alice-hofn-room'],
      ['s61-c90-prompt', 3, new Map(),
        'source-original-s61-c90-art', 'original S61 independent continuation', 's61-hofn-streets'],
      ['s26-choice-nick-01', 0, new Map([['s26-route-choice', 1]]),
        'visual-s26-nick-choice-1', 'S26 Nick route', 's26-nick-steps-conversation'],
      ['s26-choice-damir-01', 0, new Map([['s26-route-choice', 2]]),
        'visual-s26-damir-choice-1', 'S26 Damir route', 's26-damir-entrance-conversation'],
      ['s26-choice-alice-01', 0, new Map([['s26-route-choice', 3]]),
        'visual-s26-alice-choice-1', 'S26 Alice route', 's26-alice-group-decision'],
      ['s38-paused-01', 1, new Map([['s26-route-choice', 1], ['s33-c1-choice', 1], ['s36-route-choice', 0]]),
        'visual-s38-alice-nick-ordinary-day-1', 'S38 camera-free ordinary day', 's38-alice-nick-camera-free-square-bench'],
      ['s39-active-01', 2, new Map([['s26-route-choice', 2]]),
        'visual-s39-alice-damir-walk-prelude-1', 'S39 musical postcard shop', 's39-alice-damir-musical-postcard-shop'],
    ];
    // A single real playthrough covers the chronological S04/S09/S13/S15/S18 art.
    // Previously every target replayed 1,000+ native actions from the airport.
    const scenicTargets = new Set(specialRoutes.slice(0, 6).map(([target]) => target));
    const scenic = await createPage(browser, 'desktop-original-scenic-sequence', { width: 1440, height: 900 });
    let routeCheckpoint = null;
    try {
    for (const [target, routeChoice, extraOverrides, variant, label, media] of specialRoutes) {
      const scenicTarget = scenicTargets.has(target);
      const special = scenicTarget ? scenic :
        await createPageFromCheckpoint(browser, `desktop-${target}`, { width: 1440, height: 900 },
          routeCheckpoint, 's17-evening-choice');
      try {
        if (target === 's18-intro-06') {
          // Save at the true native branch point, then reuse this exact
          // snapshot for Nick, Damir, Alice and later CG routes.
          await advanceToBeat(special.page, 's17-evening-choice');
          await openReaderSettings(special.page);
          await special.page.locator('#save').click();
          await special.page.waitForFunction(() =>
            document.querySelector('#status')?.textContent === 'Сохранено');
          routeCheckpoint = await special.context.storageState();
          assert.ok(routeCheckpoint.origins.some(origin => origin.localStorage.length > 0),
            'Native pre-route save missing from browser storage state');
          await special.page.locator('[data-ui="continue-story"]').click();
          assert.equal(await special.page.locator('.ludory-narrative__panel').getAttribute('data-beat-id'),
            's17-evening-choice', 'saving the route checkpoint must not consume a choice');
        }
        const overrides = new Map([['s17-evening-choice', routeChoice], ...extraOverrides]);
        await advanceToBeat(special.page, target, overrides);
        await assertPilotCue(special.page, target, variant, label, media);
        await special.page.screenshot({ path: join(evidenceDir, `desktop-${target}.png`), fullPage: true });
        // Only CG has a responsive portrait-source contract; scene backgrounds
        // keep the same authored source across viewport sizes.
        if (media !== 's04-thingvellir-trail' && media !== 's09-skogafoss-trail') {
          await assertResponsiveSourceSwitch(special.page, media, label);
        }
        await captureMobileViewports(special.page, `mobile-${target}`, target, variant, `mobile ${label}`, media);
        if (target === 's38-paused-01' || target === 's39-active-01') {
          await special.page.setViewportSize({ width: 320, height: 700 });
          await special.page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          if (target === 's39-active-01') {
            // A restored native beat has no in-memory history: local Back must still exist.
            await openReaderSettings(special.page);
            await special.page.locator('#save').click();
            await special.page.waitForFunction(() => document.querySelector('#status')?.textContent === 'Сохранено');
            await special.page.reload({ waitUntil: 'networkidle' });
            await special.page.waitForFunction(() => document.querySelector('#status')?.textContent === 'Сохранение восстановлено');
            await special.page.locator('[data-ui="continue-story"]').click();
            assert.equal(await special.page.locator('.ludory-narrative__panel').getAttribute('data-beat-id'), target,
              'Save→Reload must resume the long S39 beat');
            assert.equal(await special.page.locator('button[data-action="narrative:back"]').count(), 0,
              'restored native history must not be fabricated');
          }
          await assertShortReaderPages(special.page, `${target}-320x700`, target === 's38-paused-01' ? s38Paused : s39Active.split(/\n\s*\n/u)[0]);
        }
        if (target === 's39-active-01') {
          // S39 active starts at the music-card shop. Café art appears only from the native
          // second paragraph beat, independently of viewport-local page count.
          await advanceToBeat(special.page, 's39-active-02');
          await assertPilotCue(special.page, 's39-active-02', 'visual-s39-alice-damir-cafe-1',
            'S39 café begins at second native beat', 's39-alice-damir-cafe');
          await captureMobileViewports(special.page, 'mobile-s39-active-02', 's39-active-02',
            'visual-s39-alice-damir-cafe-1', 'S39 café second beat', 's39-alice-damir-cafe');
          await advanceToBeat(special.page, 's39-active-03');
          await assertPilotCue(special.page, 's39-active-03', 'visual-s39-alice-damir-cafe-1',
            'S39 café remains through third beat', 's39-alice-damir-cafe');
          await advanceToBeat(special.page, 's39-common-01');
          await assertPilotCue(special.page, 's39-common-01', 'visual-s39-alice-damir-cafe-walk-1', 'S39 street bread invitation', 's39-damir-invites-alice-to-buy-bread');
          await special.page.screenshot({ path: join(evidenceDir, 'desktop-s39-cafe-walk.png'), fullPage: true });
          await captureMobileViewports(special.page, 'mobile-s39-cafe-walk', 's39-common-01', 'visual-s39-alice-damir-cafe-walk-1', 'mobile S39 street bread invitation', 's39-damir-invites-alice-to-buy-bread');
          await special.page.setViewportSize({ width: 1440, height: 900 });
          await special.page.evaluate(() => new Promise(resolve =>
            requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
          await assertPilotCue(special.page, 's39-common-01', 'visual-s39-alice-damir-cafe-walk-1', 'desktop S39 street bread invitation 1440x900', 's39-damir-invites-alice-to-buy-bread');
          await special.page.screenshot({ path: join(evidenceDir, 'desktop-s39-cafe-walk-1440x900.png'), fullPage: true });
          await special.page.setViewportSize({ width: 390, height: 844 });
          await special.page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          await assertShortReaderPages(special.page, 's39-common-390x844', s39Common);
          await advanceToBeat(special.page, 's46-intro-01');
          await assertPilotCue(special.page, 's46-intro-01', 'visual-s46-airport-bus-day-1', 'S46 airport bus', 's46-airport-bus-day');
          await advanceToBeat(special.page, 's46-common-01');
          await assertPilotCue(special.page, 's46-common-01', 'visual-s46-damir-epilogue-month-later-1', 'S46 month-later epilogue', 's46-damir-epilogue-month-later');
          await special.page.screenshot({ path: join(evidenceDir, 'desktop-s46-epilogue.png'), fullPage: true });
        }
        assert.deepEqual(special.errors, [], `${label} JS errors: ${special.errors.join('; ')}`);
      } finally { if (!scenicTarget) await special.context.close(); }
    }
    } finally { await scenic.context.close(); }
    process.stdout.write('M4_BROWSER_QA_PASS: mobile/desktop, Save/Reload/Back, S01→S03, S07, S18, S26 mobile/desktop, S38/S39 mobile/desktop, S44/S46→S48, fonts, image geometry, no JS errors\n');
  } finally {
    if (browser) await browser.close();
    await new Promise(fulfill => server.close(fulfill));
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
