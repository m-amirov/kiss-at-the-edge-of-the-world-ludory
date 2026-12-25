/* Author-owned reader controls. All story transitions and saves remain Ludory-owned. */
import { installReaderPagination } from './reader-pagination.js';
import { createStageContinuity } from './stage-continuity.js';
import { createMusicDirector, musicCueForBeat, bindNarrativeAudioDirector } from './music-director.js';

export function mayAdvanceFromTarget(target) {
  return typeof target?.closest === 'function' &&
    !target.closest('button, a, input, textarea, select, [contenteditable], [role="button"]') &&
    !target.closest('.ludory-narrative__toolbar, .ludory-narrative__journal');
}

export function originalReaderTitle(title) {
  return title.replace(/\s*·\s*Ludory\s*$/u, '');
}

export function originalMenuActionLabel(hasSave, locale = 'ru') {
  if (locale === 'en') return hasSave ? 'Continue Reading' : 'New Game';
  return hasSave ? 'Продолжить чтение' : 'Новая игра';
}

const originalUi = Object.freeze({
  ru: { home: 'Главное меню', kicker: 'РОМАНТИЧЕСКАЯ ИСТОРИЯ · ИСЛАНДИЯ',
    title: 'Поцелуй на краю света', summary: 'Три недели дороги. Три возможные истории любви. И возможность выбрать себя.',
    restart: 'Начать заново', settings: 'Настройки', size: 'Размер текста', normal: 'Обычный', large: 'Крупный',
    volume: 'Громкость музыки', musicOn: 'Музыка: вкл.', musicOff: 'Музыка: выкл.', menu: 'Меню',
    restartConfirm: 'Начать историю заново? Текущее сохранение будет удалено.' },
  en: { home: 'Main Menu', kicker: 'ROMANTIC STORY · ICELAND',
    title: 'Kiss at the Edge of the World', summary: 'Three weeks on the road. Three possible love stories. And the chance to choose yourself.',
    restart: 'Start Over', settings: 'Settings', size: 'Text size', normal: 'Normal', large: 'Large',
    volume: 'Music volume', musicOn: 'Music: on', musicOff: 'Music: off', menu: 'Menu',
    restartConfirm: 'Start a new playthrough? Your current save will be deleted.' },
});

// The pinned Studio shell exposes native save/restore outcomes in #status.
// Observe those outcomes, not a localStorage key: the platform may use SDK storage.
export function originalSaveAvailableFromRuntimeStatus(status, previous = false) {
  if (['Сохранено', 'Сохранение восстановлено', 'Saved', 'Save restored'].includes(status)) return true;
  if (['Не удалось сохранить', 'Could not save'].includes(status)) return previous === true;
  return false;
}

const ORIGINAL_CG_RESPONSIVE_SOURCES = Object.freeze({
  'vis-s04-alice-damir-understood-silence.png': Object.freeze({ portrait: 'vis-s04-alice-damir-understood-silence-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-return-van-nick-wakes.png': Object.freeze({ portrait: 'vis-s04-return-van-nick-wakes-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-mitten-left-on-post.png': Object.freeze({ portrait: 'vis-s04-mitten-left-on-post-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-four-friends-chocolate-bench.png': Object.freeze({ portrait: 'vis-s04-four-friends-chocolate-bench-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-damir-alice-walk-conversation.png': Object.freeze({ portrait: 'vis-s04-damir-alice-walk-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-nick-shows-mitten-frame.png': Object.freeze({ portrait: 'vis-s04-nick-shows-mitten-frame-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-alice-nick-water-path.png': Object.freeze({ portrait: 'vis-s04-alice-nick-water-path-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-alice-eric-overheard-question.png': Object.freeze({ portrait: 'vis-s04-alice-eric-overheard-question-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-nick-holds-lost-mitten.png': Object.freeze({ portrait: 'vis-s04-nick-holds-lost-mitten-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-return-van-quiet-conversation.png': Object.freeze({ portrait: 'vis-s04-return-van-quiet-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-group-discovers-red-mitten.png': Object.freeze({ portrait: 'vis-s04-group-discovers-red-mitten-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-four-friends-windy-trail.png': Object.freeze({ portrait: 'vis-s04-four-friends-windy-trail-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-group-cleans-unlocked-kitchen.png': Object.freeze({ portrait: 'vis-s65-group-cleans-unlocked-kitchen-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-alice-photographs-sign.png': Object.freeze({ portrait: 'vis-s65-alice-photographs-sign-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-eric-bun-before-sharing.png': Object.freeze({ portrait: 'vis-s65-eric-bun-before-sharing-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-damir-arrives-with-nuts.png': Object.freeze({ portrait: 'vis-s65-damir-arrives-with-nuts-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-nick-accidental-frame-consent.png': Object.freeze({ portrait: 'vis-s65-nick-accidental-frame-consent-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-four-friends-timer-photo.png': Object.freeze({ portrait: 'vis-s04-four-friends-timer-photo-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-alice-reviews-consented-clip.png': Object.freeze({ portrait: 'vis-s04-alice-reviews-consented-clip-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-barefoot-nick-enters.png': Object.freeze({ portrait: 'vis-s65-barefoot-nick-enters-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-alice-eric-private-pause.png': Object.freeze({ portrait: 'vis-s65-alice-eric-private-pause-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-midnight-four-friends-laugh.png': Object.freeze({ portrait: 'vis-s65-midnight-four-friends-laugh-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-nick-asks-photo-permission.png': Object.freeze({ portrait: 'vis-s65-nick-asks-photo-permission-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-nick-asks-camera-consent.png': Object.freeze({ portrait: 'vis-s04-nick-asks-camera-consent-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-nick-camera-away.png': Object.freeze({ portrait: 'vis-s04-nick-camera-away-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-damir-hat-joke.png': Object.freeze({ portrait: 'vis-s04-damir-hat-joke-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s02-alice-route-map-in-van.png': Object.freeze({ portrait: 'vis-s02-alice-route-map-in-van-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s03-alice-career-notebook.png': Object.freeze({ portrait: 'vis-s03-alice-career-notebook-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s03-alice-editor-morning-call.png': Object.freeze({ portrait: 'vis-s03-alice-editor-morning-call-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s02-cafe-alice-damir-respects-boundaries.png': Object.freeze({ portrait: 'vis-s02-cafe-alice-damir-respects-boundaries-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s02-cafe-eric-map-and-alice-notes.png': Object.freeze({ portrait: 'vis-s02-cafe-eric-map-and-alice-notes-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s02-eric-damir-van-conversation.png': Object.freeze({ portrait: 'vis-s02-eric-damir-van-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s02-cafe-damir-tension.png': Object.freeze({ portrait: 'vis-s02-cafe-damir-tension-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s02-group-interview-at-cafe.png': Object.freeze({ portrait: 'vis-s02-group-interview-at-cafe-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s02-alice-calls-editor-at-cafe.png': Object.freeze({ portrait: 'vis-s02-alice-calls-editor-at-cafe-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s02-damir-appointment-in-van.png': Object.freeze({ portrait: 'vis-s02-damir-appointment-in-van-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s02-eric-nick-radio-dialogue.png': Object.freeze({ portrait: 'vis-s02-eric-nick-radio-dialogue-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s01-alice-damir-back-seat.png': Object.freeze({ portrait: 'vis-s01-alice-damir-back-seat-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s01-alice-nick-back-seat.png': Object.freeze({ portrait: 'vis-s01-alice-nick-back-seat-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s01-alice-eric-front-seat.png': Object.freeze({ portrait: 'vis-s01-alice-eric-front-seat-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s01-four-friends-damir-coffee-reunion.png': Object.freeze({ portrait: 'vis-s01-four-friends-damir-coffee-reunion-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s01-alice-eric-nick-arrival.png': Object.freeze({ portrait: 'vis-s01-alice-eric-nick-arrival-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s01-alice-nick-suitcase-off-belt.png': Object.freeze({ portrait: 'vis-s01-alice-nick-suitcase-off-belt-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s01-alice-nick-first-meeting.png': Object.freeze({ portrait: 'vis-s01-alice-nick-first-meeting-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s01-alice-carousel-phone.png': Object.freeze({ portrait: 'vis-s01-alice-carousel-phone-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s45-alice-nick-consensual-forehead-touch-after-kiss.png': Object.freeze({ portrait: 'vis-s45-alice-nick-consensual-forehead-touch-after-kiss-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s31-alice-asks-host-and-saves-bakery-address.png': Object.freeze({ portrait: 'vis-s31-alice-asks-host-and-saves-bakery-address-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s17-alice-considers-four-coats-in-hofn-hall.png': Object.freeze({ portrait: 'vis-s17-alice-considers-four-coats-in-hofn-hall-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s02-nick-shares-half-bun-as-group-leaves-cafe.png': Object.freeze({ portrait: 'vis-s02-nick-shares-half-bun-as-group-leaves-cafe-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s51-alice-reflects-before-return-to-reykjavik.png': Object.freeze({ portrait: 'vis-s51-alice-reflects-before-return-to-reykjavik-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s51-alice-finds-handdrawn-honest-card-agreement.png': Object.freeze({ portrait: 'vis-s51-alice-finds-handdrawn-honest-card-agreement-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s35-alice-receives-editor-new-angle-message.png': Object.freeze({ portrait: 'vis-s35-alice-receives-editor-new-angle-message-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s35-alice-reads-problematic-editorial-draft-in-cafe.png': Object.freeze({ portrait: 'vis-s35-alice-reads-problematic-editorial-draft-in-cafe-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s08-alice-damir-laugh-with-two-coffee-mugs-by-window.png': Object.freeze({ portrait: 'vis-s08-alice-damir-laugh-with-two-coffee-mugs-by-window-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s08-alice-looks-back-damir-closes-overfull-backpack.png': Object.freeze({ portrait: 'vis-s08-alice-looks-back-damir-closes-overfull-backpack-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s08-alice-returns-to-private-notebook-two-observations.png': Object.freeze({ portrait: 'vis-s08-alice-returns-to-private-notebook-two-observations-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s40-alice-smiles-at-friends-walk-coffee-reply.png': Object.freeze({ portrait: 'vis-s40-alice-smiles-at-friends-walk-coffee-reply-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s40-alice-notes-band-name-for-herself.png': Object.freeze({ portrait: 'vis-s40-alice-notes-band-name-for-herself-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s40-alice-smiles-and-closes-laptop-after-writing.png': Object.freeze({ portrait: 'vis-s40-alice-smiles-and-closes-laptop-after-writing-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s64-nick-passes-hostess-note-alice-keeps-her-book.png': Object.freeze({ portrait: 'vis-s64-nick-passes-hostess-note-alice-keeps-her-book-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s64-alice-marks-week-without-travel-on-trail.png': Object.freeze({ portrait: 'vis-s64-alice-marks-week-without-travel-on-trail-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s64-alice-rereads-proposal-at-guesthouse-before-send.png': Object.freeze({ portrait: 'vis-s64-alice-rereads-proposal-at-guesthouse-before-send-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s52-nick-sees-small-empty-photo-frame-silent-film-callback.png': Object.freeze({ portrait: 'vis-s52-nick-sees-small-empty-photo-frame-silent-film-callback-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s52-alice-recognizes-similar-puffin-postcard-callback.png': Object.freeze({ portrait: 'vis-s52-alice-recognizes-similar-puffin-postcard-callback-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s52-cafe-owner-offers-unrelated-small-child-mitten.png': Object.freeze({ portrait: 'vis-s52-cafe-owner-offers-unrelated-small-child-mitten-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s29-alice-films-nick-unposed-face-in-wind.png': Object.freeze({ portrait: 'vis-s29-alice-films-nick-unposed-face-in-wind-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s29-alice-picks-absurd-puffin-postcard-nick-matches-stamp.png': Object.freeze({ portrait: 'vis-s29-alice-picks-absurd-puffin-postcard-nick-matches-stamp-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s29-nick-offers-alice-usb-card-reader-at-van.png': Object.freeze({ portrait: 'vis-s29-nick-offers-alice-usb-card-reader-at-van-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s29-alice-speaks-to-nick-with-camera-on-bench.png': Object.freeze({ portrait: 'vis-s29-alice-speaks-to-nick-with-camera-on-bench-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s22-alice-quiet-road-request-after-dinner-memory.png': Object.freeze({ portrait: 'vis-s22-alice-quiet-road-request-after-dinner-memory-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s22-alice-eric-evening-seydisfjordur-fishing-harbor-walk.png': Object.freeze({ portrait: 'vis-s22-alice-eric-evening-seydisfjordur-fishing-harbor-walk-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s22-nick-records-consented-luggage-unload-at-seydisfjordur.png': Object.freeze({ portrait: 'vis-s22-nick-records-consented-luggage-unload-at-seydisfjordur-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s24-alice-confirms-smokehouse-question-on-walk-home.png': Object.freeze({ portrait: 'vis-s24-alice-confirms-smokehouse-question-on-walk-home-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s24-nick-invites-camera-free-evening-without-answer-now.png': Object.freeze({ portrait: 'vis-s24-nick-invites-camera-free-evening-without-answer-now-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s24-nick-brief-hand-assistance-off-low-pier-planks.png': Object.freeze({ portrait: 'vis-s24-nick-brief-hand-assistance-off-low-pier-planks-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s63-alice-notes-next-music-venue-from-local-woman.png': Object.freeze({ portrait: 'vis-s63-alice-notes-next-music-venue-from-local-woman-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s63-alice-keeps-concert-ticket-in-book-private-note.png': Object.freeze({ portrait: 'vis-s63-alice-keeps-concert-ticket-in-book-private-note-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s63-alice-sets-alarm-after-group-departure-message.png': Object.freeze({ portrait: 'vis-s63-alice-sets-alarm-after-group-departure-message-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s63-nick-smiles-alice-returns-concert-with-tea.png': Object.freeze({ portrait: 'vis-s63-nick-smiles-alice-returns-concert-with-tea-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s63-violinist-writes-melody-on-alice-ticket.png': Object.freeze({ portrait: 'vis-s63-violinist-writes-melody-on-alice-ticket-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s50-eric-signs-postcard-for-sister-with-wooden-bird.png': Object.freeze({ portrait: 'vis-s50-eric-signs-postcard-for-sister-with-wooden-bird-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s50-eric-recalls-sister-changing-game-rules.png': Object.freeze({ portrait: 'vis-s50-eric-recalls-sister-changing-game-rules-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s50-eric-keeps-paper-bird-motif-bookmark.png': Object.freeze({ portrait: 'vis-s50-eric-keeps-paper-bird-motif-bookmark-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s50-alice-writes-private-line-on-postcard.png': Object.freeze({ portrait: 'vis-s50-alice-writes-private-line-on-postcard-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s50-eric-shows-childhood-potato-flatbread-recipe.png': Object.freeze({ portrait: 'vis-s50-eric-shows-childhood-potato-flatbread-recipe-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s49-eric-invites-alice-to-window-seat-quiet-callback.png': Object.freeze({ portrait: 'vis-s49-eric-invites-alice-to-window-seat-quiet-callback-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s49-alice-initiates-dance-familiar-melody-callback.png': Object.freeze({ portrait: 'vis-s49-alice-initiates-dance-familiar-melody-callback-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s49-eric-returns-alices-scarf-at-stairs-goodnight.png': Object.freeze({ portrait: 'vis-s49-eric-returns-alices-scarf-at-stairs-goodnight-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s49-alice-eric-cold-lakeshore-single-lamp-reflection.png': Object.freeze({ portrait: 'vis-s49-alice-eric-cold-lakeshore-single-lamp-reflection-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s41-alice-reflects-on-facts-before-editor-call.png': Object.freeze({ portrait: 'vis-s41-alice-reflects-on-facts-before-editor-call-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s41-alice-solo-hot-chocolate-without-editor-messages.png': Object.freeze({ portrait: 'vis-s41-alice-solo-hot-chocolate-without-editor-messages-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s41-four-friends-camera-free-waterfront-walk.png': Object.freeze({ portrait: 'vis-s41-four-friends-camera-free-waterfront-walk-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s41-four-friends-arrive-reykjavik-luggage-thermos.png': Object.freeze({ portrait: 'vis-s41-four-friends-arrive-reykjavik-luggage-thermos-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s33-alice-takes-time-before-group-dinner.png': Object.freeze({ portrait: 'vis-s33-alice-takes-time-before-group-dinner-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s33-alice-nick-silent-shared-van-after-deletion.png': Object.freeze({ portrait: 'vis-s33-alice-nick-silent-shared-van-after-deletion-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s33-alice-reads-closed-access-confirmation-on-own-time.png': Object.freeze({ portrait: 'vis-s33-alice-reads-closed-access-confirmation-on-own-time-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s33-nick-closes-laptop-before-rework.png': Object.freeze({ portrait: 'vis-s33-nick-closes-laptop-before-rework-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s33-alice-nick-review-earlier-edit-and-set-limits.png': Object.freeze({ portrait: 'vis-s33-alice-nick-review-earlier-edit-and-set-limits-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s32-alice-notes-time-place-and-cooled-bun-only.png': Object.freeze({ portrait: 'vis-s32-alice-notes-time-place-and-cooled-bun-only-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s32-eric-leaves-forgotten-scarf-by-closed-door.png': Object.freeze({ portrait: 'vis-s32-eric-leaves-forgotten-scarf-by-closed-door-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s32-alice-honest-ending-no-shared-winter-promise.png': Object.freeze({ portrait: 'vis-s32-alice-honest-ending-no-shared-winter-promise-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s32-eric-gives-alice-bun-bag-without-pressure.png': Object.freeze({ portrait: 'vis-s32-eric-gives-alice-bun-bag-without-pressure-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s32-alice-asks-time-apart-eric-listens.png': Object.freeze({ portrait: 'vis-s32-alice-asks-time-apart-eric-listens-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s23-alice-saves-draft-and-sets-tomorrow-reminder.png': Object.freeze({ portrait: 'vis-s23-alice-saves-draft-and-sets-tomorrow-reminder-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s23-alice-closes-laptop-after-marina-reply.png': Object.freeze({ portrait: 'vis-s23-alice-closes-laptop-after-marina-reply-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s23-alice-confirms-tomorrow-smokehouse-visit-by-phone.png': Object.freeze({ portrait: 'vis-s23-alice-confirms-tomorrow-smokehouse-visit-by-phone-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s23-group-returns-to-van-bread-four-cups-gull-joke.png': Object.freeze({ portrait: 'vis-s23-group-returns-to-van-bread-four-cups-gull-joke-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s43-alice-walks-city-alone-with-phone-off.png': Object.freeze({ portrait: 'vis-s43-alice-walks-city-alone-with-phone-off-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s43-alice-tells-acquaintance-about-road-and-pauses.png': Object.freeze({ portrait: 'vis-s43-alice-tells-acquaintance-about-road-and-pauses-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s43-alice-independent-evening-before-choice.png': Object.freeze({ portrait: 'vis-s43-alice-independent-evening-before-choice-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s43-group-dinner-empty-harbor-frame-and-tea.png': Object.freeze({ portrait: 'vis-s43-group-dinner-empty-harbor-frame-and-tea-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s43-alice-reviews-and-finishes-editorial-letter.png': Object.freeze({ portrait: 'vis-s43-alice-reviews-and-finishes-editorial-letter-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s43-alice-chooses-modern-city-book-in-bookstore.png': Object.freeze({ portrait: 'vis-s43-alice-chooses-modern-city-book-in-bookstore-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s34-alice-rewrites-article-on-floor-beside-suitcase.png': Object.freeze({ portrait: 'vis-s34-alice-rewrites-article-on-floor-beside-suitcase-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s34-closed-route-group-discusses-tomorrow-opposite-sides.png': Object.freeze({ portrait: 'vis-s34-closed-route-group-discusses-tomorrow-opposite-sides-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s34-damir-leaves-toward-stairs-alice-chosen-pause.png': Object.freeze({ portrait: 'vis-s34-damir-leaves-toward-stairs-alice-chosen-pause-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s34-alice-walks-alone-with-coffee-phone-pocket.png': Object.freeze({ portrait: 'vis-s34-alice-walks-alone-with-coffee-phone-pocket-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s34-damir-shares-clinic-date-and-own-decision.png': Object.freeze({ portrait: 'vis-s34-damir-shares-clinic-date-and-own-decision-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s34-alice-reads-marina-morning-letter-uneasy.png': Object.freeze({ portrait: 'vis-s34-alice-reads-marina-morning-letter-uneasy-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s12-alice-damir-chosen-ten-minute-hot-chocolate.png': Object.freeze({ portrait: 'vis-s12-alice-damir-chosen-ten-minute-hot-chocolate-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s12-alice-walks-back-to-guesthouse-alone.png': Object.freeze({ portrait: 'vis-s12-alice-walks-back-to-guesthouse-alone-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s12-damir-holds-cafe-door-alice-zips-jacket.png': Object.freeze({ portrait: 'vis-s12-damir-holds-cafe-door-alice-zips-jacket-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s12-alice-notes-bus-route-after-damir-points.png': Object.freeze({ portrait: 'vis-s12-alice-notes-bus-route-after-damir-points-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s12-alice-writes-promised-action-in-notebook-alone.png': Object.freeze({ portrait: 'vis-s12-alice-writes-promised-action-in-notebook-alone-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s12-nick-places-folded-towels-and-hostess-thanks.png': Object.freeze({ portrait: 'vis-s12-nick-places-folded-towels-and-hostess-thanks-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s12-alice-damir-yield-at-shared-corridor-basin.png': Object.freeze({ portrait: 'vis-s12-alice-damir-yield-at-shared-corridor-basin-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s25-eric-shows-alice-two-course-testing-messages.png': Object.freeze({ portrait: 'vis-s25-eric-shows-alice-two-course-testing-messages-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s25-alice-returns-eric-course-page-with-two-questions.png': Object.freeze({ portrait: 'vis-s25-alice-returns-eric-course-page-with-two-questions-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s25-nick-shows-alice-producer-reply-with-damir.png': Object.freeze({ portrait: 'vis-s25-nick-shows-alice-producer-reply-with-damir-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s25-alice-records-hostess-after-permission-at-smokehouse.png': Object.freeze({ portrait: 'vis-s25-alice-records-hostess-after-permission-at-smokehouse-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s25-damir-holds-door-as-alice-reaches-for-jacket.png': Object.freeze({ portrait: 'vis-s25-damir-holds-door-as-alice-reaches-for-jacket-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s25-three-friends-offer-alice-independent-trip.png': Object.freeze({ portrait: 'vis-s25-three-friends-offer-alice-independent-trip-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s56-group-listens-to-music-on-paused-route.png': Object.freeze({ portrait: 'vis-s56-group-listens-to-music-on-paused-route-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s56-alice-damir-laugh-about-new-chorus.png': Object.freeze({ portrait: 'vis-s56-alice-damir-laugh-about-new-chorus-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s56-damir-points-out-cafe-for-future-food-stop.png': Object.freeze({ portrait: 'vis-s56-damir-points-out-cafe-for-future-food-stop-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s56-alice-damir-pause-at-hotel-door-without-promises.png': Object.freeze({ portrait: 'vis-s56-alice-damir-pause-at-hotel-door-without-promises-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s56-damir-wet-sleeve-drips-near-alices-boot.png': Object.freeze({ portrait: 'vis-s56-damir-wet-sleeve-drips-near-alices-boot-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s56-alice-keeps-new-evening-without-promises.png': Object.freeze({ portrait: 'vis-s56-alice-keeps-new-evening-without-promises-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s56-alice-chooses-slow-dance-with-damir.png': Object.freeze({ portrait: 'vis-s56-alice-chooses-slow-dance-with-damir-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s36-group-talks-about-radio-with-repair-receipt.png': Object.freeze({ portrait: 'vis-s36-group-talks-about-radio-with-repair-receipt-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s36-group-visits-small-cafe-after-repair-walk.png': Object.freeze({ portrait: 'vis-s36-group-visits-small-cafe-after-repair-walk-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s36-alice-writes-private-observations-during-repair-wait.png': Object.freeze({ portrait: 'vis-s36-alice-writes-private-observations-during-repair-wait-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s36-group-organizes-coffee-while-eric-talks-to-mechanic.png': Object.freeze({ portrait: 'vis-s36-group-organizes-coffee-while-eric-talks-to-mechanic-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s36-alice-reflects-how-to-spend-repair-wait.png': Object.freeze({ portrait: 'vis-s36-alice-reflects-how-to-spend-repair-wait-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s36-mechanic-explains-resolved-tire-puncture.png': Object.freeze({ portrait: 'vis-s36-mechanic-explains-resolved-tire-puncture-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s36-damir-brings-coffee-while-eric-rests-at-garage.png': Object.freeze({ portrait: 'vis-s36-damir-brings-coffee-while-eric-rests-at-garage-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s36-alice-puts-found-glove-in-van-door-pocket.png': Object.freeze({ portrait: 'vis-s36-alice-puts-found-glove-in-van-door-pocket-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s60-alice-shares-four-uneven-chocolate-pieces.png': Object.freeze({ portrait: 'vis-s60-alice-shares-four-uneven-chocolate-pieces-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s60-nick-presents-crooked-napkin-route-to-alice.png': Object.freeze({ portrait: 'vis-s60-nick-presents-crooked-napkin-route-to-alice-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s60-alice-repairs-wooden-bird-head-with-tape.png': Object.freeze({ portrait: 'vis-s60-alice-repairs-wooden-bird-head-with-tape-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s60-group-reacts-to-intact-wooden-bird-talisman.png': Object.freeze({ portrait: 'vis-s60-group-reacts-to-intact-wooden-bird-talisman-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s60-four-friends-show-intact-souvenirs-during-blackout.png': Object.freeze({ portrait: 'vis-s60-four-friends-show-intact-souvenirs-during-blackout-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s60-blackout-dinner-damir-discovers-lemon-on-bread.png': Object.freeze({ portrait: 'vis-s60-blackout-dinner-damir-discovers-lemon-on-bread-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s18-eric-selects-saved-song-for-future-drive.png': Object.freeze({ portrait: 'vis-s18-eric-selects-saved-song-for-future-drive-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s18-alice-eric-polite-goodbye-at-guesthouse-door.png': Object.freeze({ portrait: 'vis-s18-alice-eric-polite-goodbye-at-guesthouse-door-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s18-alice-eric-return-walk-without-handholding.png': Object.freeze({ portrait: 'vis-s18-alice-eric-return-walk-without-handholding-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s18-eric-returns-scarf-and-notes-song-on-map.png': Object.freeze({ portrait: 'vis-s18-eric-returns-scarf-and-notes-song-on-map-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s18-eric-thanks-alice-for-detour-notebook.png': Object.freeze({ portrait: 'vis-s18-eric-thanks-alice-for-detour-notebook-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s18-eric-asks-about-tomorrows-seat-without-pressure.png': Object.freeze({ portrait: 'vis-s18-eric-asks-about-tomorrows-seat-without-pressure-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s18-four-friends-pack-in-hall-before-morning-departure.png': Object.freeze({ portrait: 'vis-s18-four-friends-pack-in-hall-before-morning-departure-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s18-host-pins-alices-safe-detour-diagram.png': Object.freeze({ portrait: 'vis-s18-host-pins-alices-safe-detour-diagram-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s28-alice-eric-sit-quietly-beside-car.png': Object.freeze({ portrait: 'vis-s28-alice-eric-sit-quietly-beside-car-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s28-alice-eric-dance-two-steps-at-car.png': Object.freeze({ portrait: 'vis-s28-alice-eric-dance-two-steps-at-car-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s28-eric-offers-alice-dry-socks-at-van.png': Object.freeze({ portrait: 'vis-s28-eric-offers-alice-dry-socks-at-van-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s28-alice-eric-read-parking-sign-together.png': Object.freeze({ portrait: 'vis-s28-alice-eric-read-parking-sign-together-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s28-eric-reveals-folded-backup-map.png': Object.freeze({ portrait: 'vis-s28-eric-reveals-folded-backup-map-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s28-alice-asks-eric-to-lead-return-path.png': Object.freeze({ portrait: 'vis-s28-alice-asks-eric-to-lead-return-path-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s28-alice-leads-marked-trail-at-fork.png': Object.freeze({ portrait: 'vis-s28-alice-leads-marked-trail-at-fork-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s62-alice-shows-group-cookbook-recipe-at-dinner.png': Object.freeze({ portrait: 'vis-s62-alice-shows-group-cookbook-recipe-at-dinner-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s62-alice-enjoys-hot-bun-with-phone-put-away.png': Object.freeze({ portrait: 'vis-s62-alice-enjoys-hot-bun-with-phone-put-away-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s62-alice-receives-friends-new-kettle-photo.png': Object.freeze({ portrait: 'vis-s62-alice-receives-friends-new-kettle-photo-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s62-alice-has-unhurried-breakfast-before-bookstore.png': Object.freeze({ portrait: 'vis-s62-alice-has-unhurried-breakfast-before-bookstore-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s62-alice-adds-line-to-unsent-letter.png': Object.freeze({ portrait: 'vis-s62-alice-adds-line-to-unsent-letter-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s62-alice-reflects-on-choosing-her-own-pace.png': Object.freeze({ portrait: 'vis-s62-alice-reflects-on-choosing-her-own-pace-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s62-alice-sits-alone-at-quiet-pool.png': Object.freeze({ portrait: 'vis-s62-alice-sits-alone-at-quiet-pool-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s62-alice-announces-a-day-of-her-own-to-group.png': Object.freeze({ portrait: 'vis-s62-alice-announces-a-day-of-her-own-to-group-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s53-nick-closes-alices-novel-after-book-exchange.png': Object.freeze({ portrait: 'vis-s53-nick-closes-alices-novel-after-book-exchange-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s53-alice-nick-discuss-future-coffee-without-filming-plans.png': Object.freeze({ portrait: 'vis-s53-alice-nick-discuss-future-coffee-without-filming-plans-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s53-alice-receives-photo-of-empty-memory-card-at-night.png': Object.freeze({ portrait: 'vis-s53-alice-receives-photo-of-empty-memory-card-at-night-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s53-nick-tells-eric-lost-glove-story-at-dinner.png': Object.freeze({ portrait: 'vis-s53-nick-tells-eric-lost-glove-story-at-dinner-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s53-alice-nick-choose-strange-city-postcard.png': Object.freeze({ portrait: 'vis-s53-alice-nick-choose-strange-city-postcard-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s53-alice-reflects-without-new-promises.png': Object.freeze({ portrait: 'vis-s53-alice-reflects-without-new-promises-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s53-nick-shows-confirmation-of-private-footage-deletion.png': Object.freeze({ portrait: 'vis-s53-nick-shows-confirmation-of-private-footage-deletion-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s53-nick-enjoys-warm-cinnamon-bun-without-phone.png': Object.freeze({ portrait: 'vis-s53-nick-enjoys-warm-cinnamon-bun-without-phone-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s38-alice-nick-camera-free-square-bench.png': Object.freeze({ portrait: 'vis-s38-alice-nick-camera-free-square-bench-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s39-damir-invites-alice-to-buy-bread.png': Object.freeze({ portrait: 'vis-s39-damir-invites-alice-to-buy-bread-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s39-alice-damir-musical-postcard-shop.png': Object.freeze({ portrait: 'vis-s39-alice-damir-musical-postcard-shop-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s39-alice-damir-repeat-unfamiliar-refrain.png': Object.freeze({ portrait: 'vis-s39-alice-damir-repeat-unfamiliar-refrain-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s39-alice-invites-damir-to-try-cafe-dish.png': Object.freeze({ portrait: 'vis-s39-alice-invites-damir-to-try-cafe-dish-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s39-damir-offers-separate-day-without-reproach.png': Object.freeze({ portrait: 'vis-s39-damir-offers-separate-day-without-reproach-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s39-damir-gives-plans-in-advance.png': Object.freeze({ portrait: 'vis-s39-damir-gives-plans-in-advance-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s39-alice-sets-alarm-for-morning-meeting.png': Object.freeze({ portrait: 'vis-s39-alice-sets-alarm-for-morning-meeting-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s39-alice-damir-share-everyday-stories.png': Object.freeze({ portrait: 'vis-s39-alice-damir-share-everyday-stories-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s39-damir-respects-no-renewed-romance.png': Object.freeze({ portrait: 'vis-s39-damir-respects-no-renewed-romance-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s39-alice-reflects-without-rewriting-the-past.png': Object.freeze({ portrait: 'vis-s39-alice-reflects-without-rewriting-the-past-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s21-alice-marks-bookstore-on-personal-map.png': Object.freeze({ portrait: 'vis-s21-alice-marks-bookstore-on-personal-map-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s21-alice-texts-friend-without-photo.png': Object.freeze({ portrait: 'vis-s21-alice-texts-friend-without-photo-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s21-alice-reviews-own-edits-with-private-notebook-closed.png': Object.freeze({ portrait: 'vis-s21-alice-reviews-own-edits-with-private-notebook-closed-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s21-alice-reads-marinas-morning-reply.png': Object.freeze({ portrait: 'vis-s21-alice-reads-marinas-morning-reply-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s21-four-friends-own-activities-after-alices-walk.png': Object.freeze({ portrait: 'vis-s21-four-friends-own-activities-after-alices-walk-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s21-alice-crosses-out-soup-receipt-note.png': Object.freeze({ portrait: 'vis-s21-alice-crosses-out-soup-receipt-note-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s21-ragna-labels-towels-as-alice-posts-note.png': Object.freeze({ portrait: 'vis-s21-ragna-labels-towels-as-alice-posts-note-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s57-alice-damir-laugh-about-neighbors-dog.png': Object.freeze({ portrait: 'vis-s57-alice-damir-laugh-about-neighbors-dog-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s57-nick-finds-charger-in-guesthouse-hall.png': Object.freeze({ portrait: 'vis-s57-nick-finds-charger-in-guesthouse-hall-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s57-alice-damir-return-with-no-new-promises.png': Object.freeze({ portrait: 'vis-s57-alice-damir-return-with-no-new-promises-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s57-alice-hugs-damir-and-wants-to-meet-again.png': Object.freeze({ portrait: 'vis-s57-alice-hugs-damir-and-wants-to-meet-again-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s57-alice-initiates-harbor-kiss.png': Object.freeze({ portrait: 'vis-s57-alice-initiates-harbor-kiss-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s57-alice-suggests-breakfast-together.png': Object.freeze({ portrait: 'vis-s57-alice-suggests-breakfast-together-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s57-alice-damir-watch-sunrise-on-stone-step.png': Object.freeze({ portrait: 'vis-s57-alice-damir-watch-sunrise-on-stone-step-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s57-alice-damir-walk-to-harbor-at-dawn.png': Object.freeze({ portrait: 'vis-s57-alice-damir-walk-to-harbor-at-dawn-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s57-alice-damir-stairway-morning-coffee.png': Object.freeze({ portrait: 'vis-s57-alice-damir-stairway-morning-coffee-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s48-eric-asks-about-alices-solo-cafe-hour.png': Object.freeze({ portrait: 'vis-s48-eric-asks-about-alices-solo-cafe-hour-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s48-group-laughs-camera-free-walk-memory.png': Object.freeze({ portrait: 'vis-s48-group-laughs-camera-free-walk-memory-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s48-alice-remembers-nick-film-title.png': Object.freeze({ portrait: 'vis-s48-alice-remembers-nick-film-title-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s48-eric-returns-alices-paper-bookmark.png': Object.freeze({ portrait: 'vis-s48-eric-returns-alices-paper-bookmark-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s48-alice-shows-shum-photo-to-nick-and-damir.png': Object.freeze({ portrait: 'vis-s48-alice-shows-shum-photo-to-nick-and-damir-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s48-alice-invites-friends-to-meet-again.png': Object.freeze({ portrait: 'vis-s48-alice-invites-friends-to-meet-again-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s48-third-candid-group-self-timer-photo.png': Object.freeze({ portrait: 'vis-s48-third-candid-group-self-timer-photo-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s48-final-breakfast-with-icelandic-cookbook.png': Object.freeze({ portrait: 'vis-s48-final-breakfast-with-icelandic-cookbook-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s37-eric-shows-sister-gift-message.png': Object.freeze({ portrait: 'vis-s37-eric-shows-sister-gift-message-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s37-alice-eric-invent-a-silly-game-rule.png': Object.freeze({ portrait: 'vis-s37-alice-eric-invent-a-silly-game-rule-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s37-alice-eric-discuss-shared-day-expectations.png': Object.freeze({ portrait: 'vis-s37-alice-eric-discuss-shared-day-expectations-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s37-eric-asks-when-alice-is-ready.png': Object.freeze({ portrait: 'vis-s37-eric-asks-when-alice-is-ready-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s37-friends-laugh-over-missing-hat.png': Object.freeze({ portrait: 'vis-s37-friends-laugh-over-missing-hat-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s37-nick-asks-for-more-late-breakfast.png': Object.freeze({ portrait: 'vis-s37-nick-asks-for-more-late-breakfast-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s37-alice-eric-early-walk-with-one-thermos.png': Object.freeze({ portrait: 'vis-s37-alice-eric-early-walk-with-one-thermos-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s37-alice-eric-enter-separate-guesthouse-rooms.png': Object.freeze({ portrait: 'vis-s37-alice-eric-enter-separate-guesthouse-rooms-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s37-alice-reflects-after-honest-conversation.png': Object.freeze({ portrait: 'vis-s37-alice-reflects-after-honest-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s37-eric-explains-weather-log-in-fishing-museum.png': Object.freeze({ portrait: 'vis-s37-eric-explains-weather-log-in-fishing-museum-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s54-nick-shows-bookmark-in-bird-book.png': Object.freeze({ portrait: 'vis-s54-nick-shows-bookmark-in-bird-book-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s54-nick-recalls-camera-free-coffee.png': Object.freeze({ portrait: 'vis-s54-nick-recalls-camera-free-coffee-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s54-group-applauds-at-karaoke-table.png': Object.freeze({ portrait: 'vis-s54-group-applauds-at-karaoke-table-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s54-alice-sings-quietly-for-nick.png': Object.freeze({ portrait: 'vis-s54-alice-sings-quietly-for-nick-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s54-alice-accepts-nick-invitation-camera-free.png': Object.freeze({ portrait: 'vis-s54-alice-accepts-nick-invitation-camera-free-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s54-nick-confesses-on-guesthouse-porch.png': Object.freeze({ portrait: 'vis-s54-nick-confesses-on-guesthouse-porch-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s42-group-laughs-together-at-evening-table.png': Object.freeze({ portrait: 'vis-s42-group-laughs-together-at-evening-table-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s42-alice-leaves-cafe-after-honest-answer.png': Object.freeze({ portrait: 'vis-s42-alice-leaves-cafe-after-honest-answer-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s42-alice-gives-honest-ending-answer.png': Object.freeze({ portrait: 'vis-s42-alice-gives-honest-ending-answer-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s42-alice-declines-to-promise-next-meeting.png': Object.freeze({ portrait: 'vis-s42-alice-declines-to-promise-next-meeting-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s42-alice-tentatively-plans-meeting.png': Object.freeze({ portrait: 'vis-s42-alice-tentatively-plans-meeting-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s42-alice-reflects-before-future-decision.png': Object.freeze({ portrait: 'vis-s42-alice-reflects-before-future-decision-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s42-nick-bakery-phone-put-away.png': Object.freeze({ portrait: 'vis-s42-nick-bakery-phone-put-away-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s59-alice-saves-inga-repaired-boardwalk-photo.png': Object.freeze({ portrait: 'vis-s59-alice-saves-inga-repaired-boardwalk-photo-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s59-group-sings-childhood-tunes.png': Object.freeze({ portrait: 'vis-s59-group-sings-childhood-tunes-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s59-group-debates-road-song-with-keys.png': Object.freeze({ portrait: 'vis-s59-group-debates-road-song-with-keys-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s59-group-sandwiches-and-napkins-in-van.png': Object.freeze({ portrait: 'vis-s59-group-sandwiches-and-napkins-in-van-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s55-horse-postcard-and-sheep-socks-callback.png': Object.freeze({ portrait: 'vis-s55-horse-postcard-and-sheep-socks-callback-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s55-damir-whistles-familiar-melody-at-gates.png': Object.freeze({ portrait: 'vis-s55-damir-whistles-familiar-melody-at-gates-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s55-group-reunites-at-farm-gates.png': Object.freeze({ portrait: 'vis-s55-group-reunites-at-farm-gates-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s55-damir-removes-gloves-and-asks-music.png': Object.freeze({ portrait: 'vis-s55-damir-removes-gloves-and-asks-music-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s55-alice-shows-damir-shum-photo.png': Object.freeze({ portrait: 'vis-s55-alice-shows-damir-shum-photo-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s55-damir-adjusts-shum-saddle.png': Object.freeze({ portrait: 'vis-s55-damir-adjusts-shum-saddle-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s55-alice-damir-water-pause-after-riding.png': Object.freeze({ portrait: 'vis-s55-alice-damir-water-pause-after-riding-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s38-alice-nick-respect-recording-boundary.png': Object.freeze({ portrait: 'vis-s38-alice-nick-respect-recording-boundary-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s38-alice-nick-ordinary-walk-after-choice.png': Object.freeze({ portrait: 'vis-s38-alice-nick-ordinary-walk-after-choice-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s38-alice-nick-exchange-two-used-books.png': Object.freeze({ portrait: 'vis-s38-alice-nick-exchange-two-used-books-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s38-alice-nick-coffee-weather-joke.png': Object.freeze({ portrait: 'vis-s38-alice-nick-coffee-weather-joke-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s38-nick-posts-glove-alice-keeps-receipt.png': Object.freeze({ portrait: 'vis-s38-nick-posts-glove-alice-keeps-receipt-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s38-alice-declines-weekend-promise.png': Object.freeze({ portrait: 'vis-s38-alice-declines-weekend-promise-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s38-alice-invites-nick-ordinary-weekend.png': Object.freeze({ portrait: 'vis-s38-alice-invites-nick-ordinary-weekend-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s38-alice-reflects-on-ordinary-day.png': Object.freeze({ portrait: 'vis-s38-alice-reflects-on-ordinary-day-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s26-damir-lets-alice-enter-first.png': Object.freeze({ portrait: 'vis-s26-damir-lets-alice-enter-first-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s26-damir-holds-door-for-hostess.png': Object.freeze({ portrait: 'vis-s26-damir-holds-door-for-hostess-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s26-alice-returns-house-eric-stays-car.png': Object.freeze({ portrait: 'vis-s26-alice-returns-house-eric-stays-car-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s26-alice-damir-cups-and-separate-rooms.png': Object.freeze({ portrait: 'vis-s26-alice-damir-cups-and-separate-rooms-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s26-alice-reflects-on-own-principle.png': Object.freeze({ portrait: 'vis-s26-alice-reflects-on-own-principle-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s26-alice-nick-honest-sink-answer.png': Object.freeze({ portrait: 'vis-s26-alice-nick-honest-sink-answer-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s26-eric-leaves-first-after-answer.png': Object.freeze({ portrait: 'vis-s26-eric-leaves-first-after-answer-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s26-alice-eric-honest-doorframe-answer.png': Object.freeze({ portrait: 'vis-s26-alice-eric-honest-doorframe-answer-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s26-alice-crosses-out-opening-line.png': Object.freeze({ portrait: 'vis-s26-alice-crosses-out-opening-line-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-eric-offers-dry-napkin.png': Object.freeze({ portrait: 'vis-s09-eric-offers-dry-napkin-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-alice-phone-away-road-to-vik.png': Object.freeze({ portrait: 'vis-s09-alice-phone-away-road-to-vik-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-alice-writes-editor-draft-in-van.png': Object.freeze({ portrait: 'vis-s09-alice-writes-editor-draft-in-van-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-alice-records-different-observations.png': Object.freeze({ portrait: 'vis-s09-alice-records-different-observations-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-boy-recovers-mitten-and-waves.png': Object.freeze({ portrait: 'vis-s09-boy-recovers-mitten-and-waves-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-alice-pauses-midway-on-stairs.png': Object.freeze({ portrait: 'vis-s09-alice-pauses-midway-on-stairs-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-mother-ties-child-shoelace.png': Object.freeze({ portrait: 'vis-s09-mother-ties-child-shoelace-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-group-approaches-wind-shelter.png': Object.freeze({ portrait: 'vis-s09-group-approaches-wind-shelter-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-nick-jokes-about-failed-view.png': Object.freeze({ portrait: 'vis-s09-nick-jokes-about-failed-view-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-damir-notices-van-before-tea.png': Object.freeze({ portrait: 'vis-s09-damir-notices-van-before-tea-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s38-nick-offers-two-museum-tickets.png': Object.freeze({ portrait: 'vis-s38-nick-offers-two-museum-tickets-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-alice-midnight-stair-descent.png': Object.freeze({ portrait: 'vis-s65-alice-midnight-stair-descent-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s38-nick-addresses-glove-envelope.png': Object.freeze({ portrait: 'vis-s38-nick-addresses-glove-envelope-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s38-alice-nick-museum-family-photo.png': Object.freeze({ portrait: 'vis-s38-alice-nick-museum-family-photo-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s49-eric-invites-alice-before-dance.png': Object.freeze({ portrait: 'vis-s49-eric-invites-alice-before-dance-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s18-alice-takes-second-thermos.png': Object.freeze({ portrait: 'vis-s18-alice-takes-second-thermos-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s18-eric-brings-two-thermoses.png': Object.freeze({ portrait: 'vis-s18-eric-brings-two-thermoses-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s11-nick-front-seat-and-alice-note.png': Object.freeze({ portrait: 'vis-s11-nick-front-seat-and-alice-note-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s11-group-walks-woman-to-bus-stop.png': Object.freeze({ portrait: 'vis-s11-group-walks-woman-to-bus-stop-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-alice-revises-private-notebook.png': Object.freeze({ portrait: 'vis-s65-alice-revises-private-notebook-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-damir-kind-word-at-doorway.png': Object.freeze({ portrait: 'vis-s65-damir-kind-word-at-doorway-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s61-alice-bun-at-cafe-window.png': Object.freeze({ portrait: 'vis-s61-alice-bun-at-cafe-window-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s61-alice-morning-friend-reply.png': Object.freeze({ portrait: 'vis-s61-alice-morning-friend-reply-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s61-alice-packs-blue-cup-and-sends-paragraph.png': Object.freeze({ portrait: 'vis-s61-alice-packs-blue-cup-and-sends-paragraph-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s61-alice-browses-used-book-shelf.png': Object.freeze({ portrait: 'vis-s61-alice-browses-used-book-shelf-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s61-alice-eats-bun-alone-on-bench.png': Object.freeze({ portrait: 'vis-s61-alice-eats-bun-alone-on-bench-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s61-alice-messages-group-before-solo-walk.png': Object.freeze({ portrait: 'vis-s61-alice-messages-group-before-solo-walk-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s61-alice-pauses-at-guesthouse-choice.png': Object.freeze({ portrait: 'vis-s61-alice-pauses-at-guesthouse-choice-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s61-alice-recovers-windblown-edit-page.png': Object.freeze({ portrait: 'vis-s61-alice-recovers-windblown-edit-page-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s61-eric-passes-bread-damir-clears-table.png': Object.freeze({ portrait: 'vis-s61-eric-passes-bread-damir-clears-table-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s61-alice-rejoins-group-with-cup-parcel.png': Object.freeze({ portrait: 'vis-s61-alice-rejoins-group-with-cup-parcel-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s15-shared-file-nick-trims-alice-receipt.png': Object.freeze({ portrait: 'vis-s15-shared-file-nick-trims-alice-receipt-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s15-privacy-alice-carries-case-nick-notebook.png': Object.freeze({ portrait: 'vis-s15-privacy-alice-carries-case-nick-notebook-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s15-observed-alice-shows-notebook-line.png': Object.freeze({ portrait: 'vis-s15-observed-alice-shows-notebook-line-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s15-evening-alice-eric-walk-to-lamp.png': Object.freeze({ portrait: 'vis-s15-evening-alice-eric-walk-to-lamp-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s15-evening-alice-eric-bird-field-guide.png': Object.freeze({ portrait: 'vis-s15-evening-alice-eric-bird-field-guide-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s15-alice-closes-private-draft-in-van.png': Object.freeze({ portrait: 'vis-s15-alice-closes-private-draft-in-van-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s15-van-nick-asks-eric-audio-consent.png': Object.freeze({ portrait: 'vis-s15-van-nick-asks-eric-audio-consent-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s15-damir-alice-share-bun-halves-at-van.png': Object.freeze({ portrait: 'vis-s15-damir-alice-share-bun-halves-at-van-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s15-nick-chooses-battery-camera-on-rail.png': Object.freeze({ portrait: 'vis-s15-nick-chooses-battery-camera-on-rail-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s15-nick-wants-to-walk-before-recording.png': Object.freeze({ portrait: 'vis-s15-nick-wants-to-walk-before-recording-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s14-alice-initiates-unplanned-evening-walk.png': Object.freeze({ portrait: 'vis-s14-alice-initiates-unplanned-evening-walk-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s14-alice-shows-eric-bird-tracks-photo.png': Object.freeze({ portrait: 'vis-s14-alice-shows-eric-bird-tracks-photo-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s14-short-route-listen-to-stream-not-record.png': Object.freeze({ portrait: 'vis-s14-short-route-listen-to-stream-not-record-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s14-van-damir-front-nick-headphones-alice-notebook.png': Object.freeze({ portrait: 'vis-s14-van-damir-front-nick-headphones-alice-notebook-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s14-group-water-check-at-van.png': Object.freeze({ portrait: 'vis-s14-group-water-check-at-van-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s14-nick-shows-sound-notes-at-van.png': Object.freeze({ portrait: 'vis-s14-nick-shows-sound-notes-at-van-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s14-skaftafell-sunlight-overlook-chosen-pace.png': Object.freeze({ portrait: 'vis-s14-skaftafell-sunlight-overlook-chosen-pace-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s14-group-agrees-return-time-at-bench.png': Object.freeze({ portrait: 'vis-s14-group-agrees-return-time-at-bench-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s14-alice-helps-eric-wet-glove-sleeve.png': Object.freeze({ portrait: 'vis-s14-alice-helps-eric-wet-glove-sleeve-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s14-eric-wet-glove-humor-before-contact.png': Object.freeze({ portrait: 'vis-s14-eric-wet-glove-humor-before-contact-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-damir-holds-notebook-page-at-alice-request.png': Object.freeze({ portrait: 'vis-s13-damir-holds-notebook-page-at-alice-request-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-nick-waves-to-child-camera-capped.png': Object.freeze({ portrait: 'vis-s13-nick-waves-to-child-camera-capped-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-eric-alice-closes-private-notebook.png': Object.freeze({ portrait: 'vis-s13-eric-alice-closes-private-notebook-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-return-damir-offers-chocolate.png': Object.freeze({ portrait: 'vis-s13-return-damir-offers-chocolate-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-return-alice-damir-nick-grocery-sorting.png': Object.freeze({ portrait: 'vis-s13-return-alice-damir-nick-grocery-sorting-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-skaftafell-eric-checks-return-sign.png': Object.freeze({ portrait: 'vis-s13-skaftafell-eric-checks-return-sign-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-skaftafell-alice-unsent-draft.png': Object.freeze({ portrait: 'vis-s13-skaftafell-alice-unsent-draft-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-skaftafell-alice-nick-gravel-sound.png': Object.freeze({ portrait: 'vis-s13-skaftafell-alice-nick-gravel-sound-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-skaftafell-water-and-sound-coordination.png': Object.freeze({ portrait: 'vis-s13-skaftafell-water-and-sound-coordination-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-vik-nick-packs-camera-before-trail.png': Object.freeze({ portrait: 'vis-s13-vik-nick-packs-camera-before-trail-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-vik-group-road-sandwich-breakfast.png': Object.freeze({ portrait: 'vis-s13-vik-group-road-sandwich-breakfast-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s10-alice-eric-road-song-unsalted-nuts.png': Object.freeze({ portrait: 'vis-s10-alice-eric-road-song-unsalted-nuts-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s10-eric-returns-erased-waterfall-postcard.png': Object.freeze({ portrait: 'vis-s10-eric-returns-erased-waterfall-postcard-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s10-alice-eric-waterfall-proof-postcard.png': Object.freeze({ portrait: 'vis-s10-alice-eric-waterfall-proof-postcard-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s30-alice-damir-exchange-horse-postcard-sheep-socks.png': Object.freeze({ portrait: 'vis-s30-alice-damir-exchange-horse-postcard-sheep-socks-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s30-alice-damir-share-earbuds-new-song.png': Object.freeze({ portrait: 'vis-s30-alice-damir-share-earbuds-new-song-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s30-damir-corrects-chocolate-filling.png': Object.freeze({ portrait: 'vis-s30-damir-corrects-chocolate-filling-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s30-alice-damir-leave-cafe-no-new-agreement.png': Object.freeze({ portrait: 'vis-s30-alice-damir-leave-cafe-no-new-agreement-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s30-alice-damir-lunch-no-premature-promise.png': Object.freeze({ portrait: 'vis-s30-alice-damir-lunch-no-premature-promise-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s30-alice-damir-clinic-interview-letter.png': Object.freeze({ portrait: 'vis-s30-alice-damir-clinic-interview-letter-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-alice-nick-sincere-tea-across-table.png': Object.freeze({ portrait: 'vis-s19-alice-nick-sincere-tea-across-table-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-alice-keeps-impossible-film-title-note.png': Object.freeze({ portrait: 'vis-s19-alice-keeps-impossible-film-title-note-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-nick-asks-to-enter-kitchen.png': Object.freeze({ portrait: 'vis-s19-nick-asks-to-enter-kitchen-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-nick-packs-camera-before-bakery.png': Object.freeze({ portrait: 'vis-s19-nick-packs-camera-before-bakery-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-alice-nick-choose-cafe-by-bread.png': Object.freeze({ portrait: 'vis-s19-alice-nick-choose-cafe-by-bread-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-group-breakfast-ordinary-conversation.png': Object.freeze({ portrait: 'vis-s19-group-breakfast-ordinary-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-nick-offers-bread-not-recording.png': Object.freeze({ portrait: 'vis-s19-nick-offers-bread-not-recording-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-alice-nick-joke-unrecorded-film-title.png': Object.freeze({ portrait: 'vis-s19-alice-nick-joke-unrecorded-film-title-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-alice-shows-private-photo-in-own-hands.png': Object.freeze({ portrait: 'vis-s19-alice-shows-private-photo-in-own-hands-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-nick-offers-tea-laptop-closed.png': Object.freeze({ portrait: 'vis-s19-nick-offers-tea-laptop-closed-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-nick-saves-empty-trail-edit.png': Object.freeze({ portrait: 'vis-s19-nick-saves-empty-trail-edit-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-alice-nick-leave-pool-reflections.png': Object.freeze({ portrait: 'vis-s19-alice-nick-leave-pool-reflections-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-nick-stops-at-corner-alice-walks-alone.png': Object.freeze({ portrait: 'vis-s19-nick-stops-at-corner-alice-walks-alone-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-alice-nick-guesthouse-threshold.png': Object.freeze({ portrait: 'vis-s19-alice-nick-guesthouse-threshold-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-alice-finds-locker-wristband.png': Object.freeze({ portrait: 'vis-s19-alice-finds-locker-wristband-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-alice-nick-water-no-photo.png': Object.freeze({ portrait: 'vis-s19-alice-nick-water-no-photo-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-alice-private-reflections-photo.png': Object.freeze({ portrait: 'vis-s19-alice-private-reflections-photo-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-nick-offers-dance-before-contact.png': Object.freeze({ portrait: 'vis-s19-nick-offers-dance-before-contact-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-damir-alice-two-clean-mugs.png': Object.freeze({ portrait: 'vis-s66-damir-alice-two-clean-mugs-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-damir-shows-three-friends-photo.png': Object.freeze({ portrait: 'vis-s66-damir-shows-three-friends-photo-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-alice-quiet-terrace-alone.png': Object.freeze({ portrait: 'vis-s66-alice-quiet-terrace-alone-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-alice-joins-doorway-planning.png': Object.freeze({ portrait: 'vis-s66-alice-joins-doorway-planning-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-alice-clips-hat-scarf-note.png': Object.freeze({ portrait: 'vis-s66-alice-clips-hat-scarf-note-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-folded-note-under-door.png': Object.freeze({ portrait: 'vis-s66-folded-note-under-door-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-alice-saves-ace-notebook.png': Object.freeze({ portrait: 'vis-s66-alice-saves-ace-notebook-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-alice-sugar-nick-yellow-hat.png': Object.freeze({ portrait: 'vis-s66-alice-sugar-nick-yellow-hat-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-alice-terrace-eric-phone-call.png': Object.freeze({ portrait: 'vis-s66-alice-terrace-eric-phone-call-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-alice-writes-marina-first-lines.png': Object.freeze({ portrait: 'vis-s66-alice-writes-marina-first-lines-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-eric-offers-two-wipes.png': Object.freeze({ portrait: 'vis-s66-eric-offers-two-wipes-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-damir-returns-scarf.png': Object.freeze({ portrait: 'vis-s66-damir-returns-scarf-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s07-nick-makes-space-at-stove.png': Object.freeze({ portrait: 'vis-s07-nick-makes-space-at-stove-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s07-nick-announces-pasta.png': Object.freeze({ portrait: 'vis-s07-nick-announces-pasta-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s07-eric-nick-kitchen-callback.png': Object.freeze({ portrait: 'vis-s07-eric-nick-kitchen-callback-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s07-nick-asks-before-camera.png': Object.freeze({ portrait: 'vis-s07-nick-asks-before-camera-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s07-alice-eric-group-photo-review.png': Object.freeze({ portrait: 'vis-s07-alice-eric-group-photo-review-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s07-nick-cropped-video-consent.png': Object.freeze({ portrait: 'vis-s07-nick-cropped-video-consent-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s07-alice-keeps-private-notebook.png': Object.freeze({ portrait: 'vis-s07-alice-keeps-private-notebook-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s07-private-photo-exchange-nick.png': Object.freeze({ portrait: 'vis-s07-private-photo-exchange-nick-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s07-group-self-timer-photo.png': Object.freeze({ portrait: 'vis-s07-group-self-timer-photo-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s07-alice-own-photo-choice.png': Object.freeze({ portrait: 'vis-s07-alice-own-photo-choice-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s07-yellow-hat-signal-equipment.png': Object.freeze({ portrait: 'vis-s07-yellow-hat-signal-equipment-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s07-nick-yellow-hat-on-hook.png': Object.freeze({ portrait: 'vis-s07-nick-yellow-hat-on-hook-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s07-nick-wet-sleeve-footage.png': Object.freeze({ portrait: 'vis-s07-nick-wet-sleeve-footage-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s03-alice-damir-silent-green-crossing.png': Object.freeze({ portrait: 'vis-s03-alice-damir-silent-green-crossing-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s03-alice-damir-walk-to-pharmacy.png': Object.freeze({ portrait: 'vis-s03-alice-damir-walk-to-pharmacy-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s03-group-dinner-ordinary-greeting.png': Object.freeze({ portrait: 'vis-s03-group-dinner-ordinary-greeting-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s03-alice-private-message-entry.png': Object.freeze({ portrait: 'vis-s03-alice-private-message-entry-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s20-alice-damir-breakfast-chat.png': Object.freeze({ portrait: 'vis-s20-alice-damir-breakfast-chat-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s20-damir-corrected-shopping-list.png': Object.freeze({ portrait: 'vis-s20-damir-corrected-shopping-list-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s20-alice-independent-bag-lift.png': Object.freeze({ portrait: 'vis-s20-alice-independent-bag-lift-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s20-damir-alice-bag-space.png': Object.freeze({ portrait: 'vis-s20-damir-alice-bag-space-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s20-damir-apartment-wall-phone.png': Object.freeze({ portrait: 'vis-s20-damir-apartment-wall-phone-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s20-damir-fish-postcard.png': Object.freeze({ portrait: 'vis-s20-damir-fish-postcard-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s20-damir-alice-grain-choice.png': Object.freeze({ portrait: 'vis-s20-damir-alice-grain-choice-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s26-alice-group-decision.png': Object.freeze({ portrait: 'vis-s26-alice-group-decision-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s05-bakery-exit-to-van.png': Object.freeze({ portrait: 'vis-s05-bakery-exit-to-van-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s05-bakery-bread-order-counter.png': Object.freeze({ portrait: 'vis-s05-bakery-bread-order-counter-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s05-bakery-camera-on-floor.png': Object.freeze({ portrait: 'vis-s05-bakery-camera-on-floor-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s05-bakery-camera-on-chair.png': Object.freeze({ portrait: 'vis-s05-bakery-camera-on-chair-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-alice-guesthouse-empty-draft.png': Object.freeze({ portrait: 'vis-s04-alice-guesthouse-empty-draft-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-guesthouse-doorway-arrival.png': Object.freeze({ portrait: 'vis-s04-guesthouse-doorway-arrival-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-guesthouse-luggage-unload.png': Object.freeze({ portrait: 'vis-s04-guesthouse-luggage-unload-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-guesthouse-parking-wait.png': Object.freeze({ portrait: 'vis-s04-guesthouse-parking-wait-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-eric-alice-windy-car-door.png': Object.freeze({ portrait: 'vis-s04-eric-alice-windy-car-door-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s03-damir-alice-separate-walk.png': Object.freeze({ portrait: 'vis-s03-damir-alice-separate-walk-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s03-damir-pharmacy-receipt.png': Object.freeze({ portrait: 'vis-s03-damir-pharmacy-receipt-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s03-damir-pharmacy-purchases.png': Object.freeze({ portrait: 'vis-s03-damir-pharmacy-purchases-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s55-shum-first-step-corrected.png': Object.freeze({ portrait: 'vis-s55-shum-first-step-corrected-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s16-guesthouse-daylight-arrival.png': Object.freeze({ portrait: 'vis-s16-guesthouse-daylight-arrival-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s16-damir-guesthouse-tea-return.png': Object.freeze({ portrait: 'vis-s16-damir-guesthouse-tea-return-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s16-damir-guesthouse-whale-tea.png': Object.freeze({ portrait: 'vis-s16-damir-guesthouse-whale-tea-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s16-damir-guesthouse-respectful-space.png': Object.freeze({ portrait: 'vis-s16-damir-guesthouse-respectful-space-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s16-damir-guesthouse-quiet-request.png': Object.freeze({ portrait: 'vis-s16-damir-guesthouse-quiet-request-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s58-seydisfjordur-evening-conversation.png': Object.freeze({ portrait: 'vis-s58-seydisfjordur-evening-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s58-group-checkout-community-note.png': Object.freeze({ portrait: 'vis-s58-group-checkout-community-note-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s58-alice-salt-noticeboard.png': Object.freeze({ portrait: 'vis-s58-alice-salt-noticeboard-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s58-nick-parsley-in-basket.png': Object.freeze({ portrait: 'vis-s58-nick-parsley-in-basket-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s58-nick-parsley-beard.png': Object.freeze({ portrait: 'vis-s58-nick-parsley-beard-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s58-nick-choosing-herbs.png': Object.freeze({ portrait: 'vis-s58-nick-choosing-herbs-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s58-eric-bread-memory.png': Object.freeze({ portrait: 'vis-s58-eric-bread-memory-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s58-eric-asks-about-bread.png': Object.freeze({ portrait: 'vis-s58-eric-asks-about-bread-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s58-damir-crooked-potato.png': Object.freeze({ portrait: 'vis-s58-damir-crooked-potato-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s58-damir-sorting-potatoes.png': Object.freeze({ portrait: 'vis-s58-damir-sorting-potatoes-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s58-seydisfjordur-group-grocery-shopping.png': Object.freeze({ portrait: 'vis-s58-seydisfjordur-group-grocery-shopping-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s58-seydisfjordur-group-grocery-walk.png': Object.freeze({ portrait: 'vis-s58-seydisfjordur-group-grocery-walk-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s61-hofn-alice-ceramic-cup.png': Object.freeze({ portrait: 'vis-s61-hofn-alice-ceramic-cup-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s61-hofn-ragna-cafe-counter.png': Object.freeze({ portrait: 'vis-s61-hofn-ragna-cafe-counter-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s61-hofn-ragna-cafe-conversation.png': Object.freeze({ portrait: 'vis-s61-hofn-ragna-cafe-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s61-hofn-marina-phone-call.png': Object.freeze({ portrait: 'vis-s61-hofn-marina-phone-call-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s14-skaftafell-chosen-walking-pace.png': Object.freeze({ portrait: 'vis-s14-skaftafell-chosen-walking-pace-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-terrace-alice-accepted-tea.png': Object.freeze({ portrait: 'vis-s66-terrace-alice-accepted-tea-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-hveragerdi-alice-first-paragraph.png': Object.freeze({ portrait: 'vis-s66-hveragerdi-alice-first-paragraph-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-skaftafell-damir-paper-map.png': Object.freeze({ portrait: 'vis-s13-skaftafell-damir-paper-map-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-skaftafell-trail-coordination.png': Object.freeze({ portrait: 'vis-s13-skaftafell-trail-coordination-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-skaftafell-notebook-remembered-voices.png': Object.freeze({ portrait: 'vis-s13-skaftafell-notebook-remembered-voices-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-hofn-nick-playful-street-dance.png': Object.freeze({ portrait: 'vis-s19-hofn-nick-playful-street-dance-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-hofn-nick-consensual-hug.png': Object.freeze({ portrait: 'vis-s19-hofn-nick-consensual-hug-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-hofn-nick-consensual-kiss.png': Object.freeze({ portrait: 'vis-s19-hofn-nick-consensual-kiss-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-hofn-street-neutral-conversation.png': Object.freeze({ portrait: 'vis-s19-hofn-street-neutral-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s08-roadside-group-recording-review.png': Object.freeze({ portrait: 'vis-s08-roadside-group-recording-review-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s08-roadside-nick-spinning-top.png': Object.freeze({ portrait: 'vis-s08-roadside-nick-spinning-top-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s08-roadside-nick-tripod-interview.png': Object.freeze({ portrait: 'vis-s08-roadside-nick-tripod-interview-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s08-corridor-interview-invitation.png': Object.freeze({ portrait: 'vis-s08-corridor-interview-invitation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s08-guesthouse-staircase-conversation.png': Object.freeze({ portrait: 'vis-s08-guesthouse-staircase-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s12-vik-street-draft-conversation.png': Object.freeze({ portrait: 'vis-s12-vik-street-draft-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s12-vik-stationery-notebook.png': Object.freeze({ portrait: 'vis-s12-vik-stationery-notebook-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s12-vik-guesthouse-towel-game.png': Object.freeze({ portrait: 'vis-s12-vik-guesthouse-towel-game-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-skogafoss-found-mitten.png': Object.freeze({ portrait: 'vis-s09-skogafoss-found-mitten-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-skogafoss-damir-tea.png': Object.freeze({ portrait: 'vis-s09-skogafoss-damir-tea-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-skogafoss-nick-missed-frame.png': Object.freeze({ portrait: 'vis-s09-skogafoss-nick-missed-frame-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-skogafoss-eric-remembered-road.png': Object.freeze({ portrait: 'vis-s09-skogafoss-eric-remembered-road-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-skogafoss-shelter-conversation.png': Object.freeze({ portrait: 'vis-s09-skogafoss-shelter-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s09-van-morning-conversation.png': Object.freeze({ portrait: 'vis-s09-van-morning-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s26-damir-entrance-conversation.png': Object.freeze({ portrait: 'vis-s26-damir-entrance-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s26-nick-steps-conversation.png': Object.freeze({ portrait: 'vis-s26-nick-steps-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s26-eric-car-conversation.png': Object.freeze({ portrait: 'vis-s26-eric-car-conversation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-corridor-improvised-dinner.png': Object.freeze({ portrait: 'vis-s65-corridor-improvised-dinner-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-first-grocery-shop.png': Object.freeze({ portrait: 'vis-s65-first-grocery-shop-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-guesthouse-locked-kitchen.png': Object.freeze({ portrait: 'vis-s65-guesthouse-locked-kitchen-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s03-damir-city-crossing.png': Object.freeze({ portrait: 'vis-s03-damir-city-crossing-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-pool-lobby-reflections.png': Object.freeze({ portrait: 'vis-s19-pool-lobby-reflections-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-trail-team-discussion.png': Object.freeze({ portrait: 'vis-s13-trail-team-discussion-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s08-roadside-object-interviews.png': Object.freeze({ portrait: 'vis-s08-roadside-object-interviews-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-nick-terrace-tea-offer.png': Object.freeze({ portrait: 'vis-s66-nick-terrace-tea-offer-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s06-eric-alice-before-touch.png': Object.freeze({ portrait: 'vis-s06-eric-alice-before-touch-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s04-guesthouse-group-playback.png': Object.freeze({ portrait: 'vis-s04-guesthouse-group-playback-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s65-midnight-eric-alice.png': Object.freeze({ portrait: 'vis-s65-midnight-eric-alice-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s05-bakery-order-wait.png': Object.freeze({ portrait: 'vis-s05-bakery-order-wait-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s08-corridor-nick-missing-boot.png': Object.freeze({ portrait: 'vis-s08-corridor-nick-missing-boot-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s06-trailhead-thermos.png': Object.freeze({ portrait: 'vis-s06-trailhead-thermos-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s53-akureyri-pool-tea.png': Object.freeze({ portrait: 'vis-s53-akureyri-pool-tea-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s33-nick-hotel-confrontation.png': Object.freeze({ portrait: 'vis-s33-nick-hotel-confrontation-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s03-damir-waterfront-talk.png': Object.freeze({ portrait: 'vis-s03-damir-waterfront-talk-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-greenhouse-team.png': Object.freeze({ portrait: 'vis-s66-greenhouse-team-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s19-hofn-pool-camera-free.png': Object.freeze({ portrait: 'vis-s19-hofn-pool-camera-free-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s15-lagoon-nick-talk.png': Object.freeze({ portrait: 'vis-s15-lagoon-nick-talk-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s66-terrace-eric-talk.png': Object.freeze({ portrait: 'vis-s66-terrace-eric-talk-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s05-bakery-pastries.png': Object.freeze({ portrait: 'vis-s05-bakery-pastries-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s06-hveragerdi-eric-alice.png': Object.freeze({ portrait: 'vis-s06-hveragerdi-eric-alice-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s08-guesthouse-strap.png': Object.freeze({ portrait: 'vis-s08-guesthouse-strap-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s16-kitchen-soup.png': Object.freeze({ portrait: 'vis-s16-kitchen-soup-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s17-hofn-guesthouse.png': Object.freeze({ portrait: 'vis-s17-hofn-guesthouse-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s20-hofn-damir-kitchen.png': Object.freeze({ portrait: 'vis-s20-hofn-damir-kitchen-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s21-alice-hofn-room.png': Object.freeze({ portrait: 'vis-s21-alice-hofn-room-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s10-vik-road-song.png': Object.freeze({ portrait: 'vis-s10-vik-road-song-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s12-vik-cafe-damir.png': Object.freeze({ portrait: 'vis-s12-vik-cafe-damir-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s13-skaftafell-travelers.webp': Object.freeze({ portrait: 'vis-s13-skaftafell-travelers-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s14-skaftafell-pace.png': Object.freeze({ portrait: 'vis-s14-skaftafell-pace-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s18-hofn-dance-lights.webp': Object.freeze({ portrait: 'vis-s18-hofn-dance-lights-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s28-hverfjall-hood.png': Object.freeze({ portrait: 'vis-s28-hverfjall-hood-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s29-nick-playback.webp': Object.freeze({ portrait: 'vis-s29-nick-playback-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s31-alice-independent-evening.webp': Object.freeze({ portrait: 'vis-s31-alice-independent-evening-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s32-eric-calendar-crossroads.png': Object.freeze({ portrait: 'vis-s32-eric-calendar-crossroads-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s34-cancelled-evening.webp': Object.freeze({ portrait: 'vis-s34-cancelled-evening-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s37-eric-alice-cafe.webp': Object.freeze({ portrait: 'vis-s37-eric-alice-cafe-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s44-eric-epilogue-month-later.png': Object.freeze({ portrait: 'vis-s44-eric-epilogue-month-later-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s45-nick-home-epilogue-month-later.png': Object.freeze({ portrait: 'vis-s45-nick-home-epilogue-month-later-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s46-damir-epilogue-month-later.png': Object.freeze({ portrait: 'vis-s46-damir-epilogue-month-later-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s47-alice-home-epilogue-month-later.png': Object.freeze({ portrait: 'vis-s47-alice-home-epilogue-month-later-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s49-reykjahlid-window-dance.png': Object.freeze({ portrait: 'vis-s49-reykjahlid-window-dance-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s52-glove-found.webp': Object.freeze({ portrait: 'vis-s52-glove-found-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s56-cafe-musicians.webp': Object.freeze({ portrait: 'vis-s56-cafe-musicians-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s62-alice-bookstore-choice-corrected.png': Object.freeze({ portrait: 'vis-s62-alice-bookstore-choice-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s63-alice-solo-concert.webp': Object.freeze({ portrait: 'vis-s63-alice-solo-concert-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s16-guesthouse-help.png': Object.freeze({ portrait: 'vis-s16-guesthouse-help-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s24-nick-pier-consent.png': Object.freeze({ portrait: 'vis-s24-nick-pier-consent-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s25-damir-clarity-talk.png': Object.freeze({ portrait: 'vis-s25-damir-clarity-talk-portrait.png', composition: 'a1-portrait-original' }),
  'vis-s03-damir.png': Object.freeze({ portrait: 'vis-s03-damir-portrait-v2.png', composition: 'a2-s03' }),
  'vis-s07-kitchen-pasta.png': Object.freeze({ portrait: 'vis-s07-kitchen-pasta-portrait.png', composition: 'a1-s07' }),
  'vis-s07-kitchen-cards.png': Object.freeze({ portrait: 'vis-s07-kitchen-cards-portrait.png', composition: 'a1-s07' }),
  'vis-s26-eric-choice.png': Object.freeze({ portrait: 'vis-s26-eric-choice-portrait.png', composition: 'a2-s26' }),
  'vis-s26-nick-choice.png': Object.freeze({ portrait: 'vis-s26-nick-choice-portrait.png', composition: 'a2-s26' }),
  // The pinned Alice/Damir portrait filenames were swapped; retain the original PNG bytes and match their depicted scenes.
  'vis-s26-damir-choice.png': Object.freeze({ portrait: 'vis-s26-alice-choice-portrait.png', composition: 'a2-s26' }),
  'vis-s26-alice-choice.png': Object.freeze({ portrait: 'vis-s26-damir-choice-portrait.png', composition: 'a2-s26' }),
  'vis-s38-alice-nick-ordinary-day.png': Object.freeze({ portrait: 'vis-s38-alice-nick-ordinary-day-portrait-v2.png', composition: 'a2-group' }),
  'vis-s39-alice-damir-cafe.png': Object.freeze({ portrait: 'vis-s39-alice-damir-cafe-portrait-v2.png', composition: 'a2-s39' }),
  'vis-s39-alice-damir-cafe-walk.png': Object.freeze({
    portrait: 'vis-s39-alice-damir-cafe-walk-portrait.png',
    composition: 'a2-s39',
  }),
});

function originalCgDesktopMediaFile(mediaFile) {
  if (ORIGINAL_CG_RESPONSIVE_SOURCES[mediaFile]) return mediaFile;
  return Object.entries(ORIGINAL_CG_RESPONSIVE_SOURCES)
    .find(([, source]) => source.portrait === mediaFile)?.[0] || mediaFile;
}

export function originalCgDesktopMediaForSource(mediaFileHint, sourceFile) {
  const hintedDesktop = mediaFileHint ? originalCgDesktopMediaFile(mediaFileHint) : '';
  const hintedSource = ORIGINAL_CG_RESPONSIVE_SOURCES[hintedDesktop];
  const hintMatchesSource = hintedDesktop && (
    sourceFile === hintedDesktop || sourceFile === hintedSource?.portrait
  );
  return hintMatchesSource ? hintedDesktop : originalCgDesktopMediaFile(sourceFile);
}

export function originalCgSource(mediaFile, viewportWidth = 1440) {
  const desktop = originalCgDesktopMediaFile(mediaFile);
  const source = ORIGINAL_CG_RESPONSIVE_SOURCES[desktop];
  return viewportWidth <= 680 && source?.portrait ? source.portrait : desktop;
}

export function originalCgMobileMode(mediaFile, viewportWidth = 1440) {
  const desktop = originalCgDesktopMediaFile(mediaFile);
  const source = ORIGINAL_CG_RESPONSIVE_SOURCES[desktop];
  if (viewportWidth > 680 || !source) return 'desktop';
  return source.portrait ? 'portrait' : 'desktop-fallback';
}

export function originalCgComposition(mediaFile) {
  const desktop = originalCgDesktopMediaFile(mediaFile);
  return ORIGINAL_CG_RESPONSIVE_SOURCES[desktop]?.composition || 'default';
}

function mayAdvanceFromKeyboardTarget(target) {
  // The narrative panel itself is a native focus target; its child buttons are not.
  if (target?.matches?.('.ludory-narrative__panel')) return true;
  return mayAdvanceFromTarget(target);
}

export async function installOriginalGameUi({ document: doc, start = null }) {
  const root = doc.querySelector('#game');
  const chrome = doc.querySelector('.reader-chrome');
  const legacyHeader = doc.querySelector('header');
  const controls = doc.querySelector('#story-controls');
  const storyTitle = doc.querySelector('#story-title');
  if (!root || !controls || (!chrome && !legacyHeader)) {
    throw new TypeError('Original game UI needs the native Ludory shell');
  }

  // The Studio-owned index and entrypoint are immutable. The authored presentation
  // module runs before the native launcher and decorates its existing DOM in place.
  doc.body.classList.add('original-game');
  const visualChrome = chrome || legacyHeader;
  visualChrome.classList.add('reader-chrome');
  controls.classList.add('reader-chrome__actions');
  storyTitle?.classList.add('reader-chrome__title');
  doc.querySelector('#status')?.classList.add('reader-status');
  if (!doc.querySelector('link[data-original-game-theme]')) {
    const stylesheet = doc.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL('./original-game.css', import.meta.url).href;
    stylesheet.dataset.originalGameTheme = '';
    doc.head.append(stylesheet);
  }

  const home = doc.createElement('section');
  home.id = 'original-home';
  home.className = 'original-home';
  home.setAttribute('role', 'dialog');
  home.setAttribute('aria-modal', 'true');
  home.setAttribute('aria-label', 'Главное меню');
  const iconUrl = new URL('../../assets/branding/kiss-at-the-edge-icon.png', import.meta.url).href;
  home.innerHTML = `
    <div class="original-home__card">
      <img class="original-home__icon" src="${iconUrl}" alt="" width="64" height="64">
      <p class="original-home__kicker">РОМАНТИЧЕСКАЯ ИСТОРИЯ · ИСЛАНДИЯ</p>
      <h1>Поцелуй на краю света</h1>
      <p class="original-home__summary">Три недели дороги. Три возможные истории любви. И возможность выбрать себя.</p>
      <div class="original-home__actions">
        <button type="button" class="original-home__primary" data-ui="continue-story">Новая игра</button>
        <div class="original-home__secondary">
          <button type="button" data-ui="new-story">Начать заново</button>
          <button type="button" data-ui="settings">Настройки</button>
        </div>
      </div>
      <div class="original-home__settings" data-ui="settings-panel" hidden>
        <p>Размер текста</p>
        <button type="button" data-ui="normal-text">Обычный</button>
        <button type="button" data-ui="large-text">Крупный</button>
      </div>
    </div>`;
  doc.body.append(home);

  // The actual game, its HUD and the title/settings panel are the authored
  // play surface. Keep native menus/selection/image drag out of that surface
  // without cancelling clicks, pointer movement, scrolling or form editing.
  const nativeFormControl = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';
  const suppressNativeGesture = event => {
    if (!event.target?.closest?.(nativeFormControl)) event.preventDefault();
  };
  for (const surface of [root, visualChrome, home]) {
    for (const event of ['contextmenu', 'selectstart', 'dragstart']) {
      surface.addEventListener(event, suppressNativeGesture, { capture: true, passive: false });
    }
  }

  const settingsPanel = home.querySelector('[data-ui="settings-panel"]');

  // Music is an authored UI setting independent of narrative saves.
  let audioStorage;
  try { audioStorage = doc.defaultView.localStorage; } catch {}
  const music = createMusicDirector({ storage: audioStorage, audioFactory: () => new doc.defaultView.Audio() });
  bindNarrativeAudioDirector(music);
  function syncMusicCue() {
    music.setCue(musicCueForBeat(root.querySelector('.ludory-narrative__panel')?.dataset.beatId));
  }
  const musicObserver = doc.defaultView.MutationObserver
    ? new doc.defaultView.MutationObserver(syncMusicCue) : null;
  musicObserver?.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-beat-id'] });
  const visibility = () => music.setBlocked('visibility', doc.hidden);
  visibility();
  doc.addEventListener('visibilitychange', visibility);
  doc.defaultView.addEventListener('blur', () => music.setBlocked('focus', true));
  doc.defaultView.addEventListener('focus', () => music.setBlocked('focus', false));
  doc.defaultView.addEventListener('pagehide', event => {
    if (event.persisted) music.setBlocked('pagehide', true);
    else { musicObserver?.disconnect(); music.dispose(); }
  });
  doc.defaultView.addEventListener('pageshow', () => music.setBlocked('pagehide', false));
  doc.addEventListener('pointerdown', () => music.unlock(), { passive: true });
  doc.addEventListener('keydown', () => music.unlock());
  const musicMute = doc.createElement('button');
  musicMute.type = 'button'; musicMute.dataset.ui = 'music-mute';
  const volumeLabel = doc.createElement('label');
  volumeLabel.textContent = 'Громкость музыки ';
  const musicVolume = doc.createElement('input');
  musicVolume.type = 'range'; musicVolume.min = '0'; musicVolume.max = '1';
  musicVolume.step = '0.05'; musicVolume.dataset.ui = 'music-volume';
  volumeLabel.append(musicVolume);
  const uiLocale = () => doc.documentElement.lang === 'en' ? 'en' : 'ru';
  const uiStrings = () => originalUi[uiLocale()];
  function drawMusic() {
    const state = music.getState();
    musicMute.textContent = state.muted ? uiStrings().musicOff : uiStrings().musicOn;
    volumeLabel.firstChild.textContent = uiStrings().volume + ' ';
    musicMute.setAttribute('aria-pressed', String(!state.muted));
    musicVolume.value = String(state.volume);
  }
  musicMute.addEventListener('click', () => { music.setMuted(!music.getState().muted); drawMusic(); });
  musicVolume.addEventListener('input', () => { music.setVolume(musicVolume.value); drawMusic(); });
  settingsPanel.append(musicMute, volumeLabel);
  drawMusic();

  // These remain the actual native Studio buttons, with their native handlers.
  // Keep the reading HUD minimal like the original game; expose utilities in menu.
  for (const id of ['language', 'save', 'restart']) {
    const nativeButton = doc.querySelector(`#${id}`);
    if (nativeButton) settingsPanel.append(nativeButton);
    if (id === 'restart' && nativeButton) nativeButton.hidden = true;
  }

  const menu = doc.createElement('button');
  menu.type = 'button';
  menu.textContent = 'Меню';
  menu.dataset.ui = 'open-menu';
  controls.prepend(menu);

  const storageKey = 'kiss-at-the-edge-ui-preferences-v1';
  const primaryAction = home.querySelector('[data-ui="continue-story"]');
  const nativeStatus = doc.querySelector('#status');
  let hasValidatedSave = false;
  let startedReading = false;
  function updateMenuAction() {
    hasValidatedSave = originalSaveAvailableFromRuntimeStatus(nativeStatus?.textContent, hasValidatedSave);
    primaryAction.textContent = originalMenuActionLabel(hasValidatedSave || startedReading, uiLocale());
  }
  function localizeAuthorUi() {
    const ui = uiStrings();
    home.setAttribute('aria-label', ui.home);
    for (const [selector, value] of [
      ['.original-home__kicker', ui.kicker], ['h1', ui.title], ['.original-home__summary', ui.summary],
      ['[data-ui="new-story"]', ui.restart], ['[data-ui="settings"]', ui.settings],
      ['[data-ui="settings-panel"] > p', ui.size], ['[data-ui="normal-text"]', ui.normal],
      ['[data-ui="large-text"]', ui.large],
    ]) home.querySelector(selector).textContent = value;
    menu.textContent = ui.menu;
    drawMusic();
    updateMenuAction();
  }
  localizeAuthorUi();
  if (doc.defaultView.MutationObserver) new doc.defaultView.MutationObserver(localizeAuthorUi)
    .observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (nativeStatus && doc.defaultView.MutationObserver) {
    // The author UI installs before startNarrative finishes its asynchronous restore.
    new doc.defaultView.MutationObserver(updateMenuAction).observe(nativeStatus,
      { childList: true, characterData: true, subtree: true });
  }
  try { doc.body.dataset.readingSize = doc.defaultView.localStorage.getItem(storageKey) === 'large' ? 'large' : 'normal'; }
  catch { doc.body.dataset.readingSize = 'normal'; }

  let menuOpen = true;
  function showMenu() {
    menuOpen = true;
    music.setBlocked('menu', true);
    home.hidden = false;
    updateMenuAction();
    root.inert = true;
    visualChrome.inert = true;
    primaryAction.focus();
  }
  function hideMenu() {
    menuOpen = false;
    startedReading = true;
    syncMusicCue();
    music.setBlocked('menu', false);
    music.unlock();
    home.hidden = true;
    root.inert = false;
    visualChrome.inert = false;
    root.querySelector('.ludory-narrative__panel')?.focus();
  }

  const stageContinuity = createStageContinuity({ document: doc, root });

  function syncCgBackdrop() {
    const stage = root.querySelector('.ludory-narrative__stage');
    const image = stage?.querySelector('.ludory-narrative__cg') ||
      stage?.querySelector('.ludory-narrative__background');
    const narrative = stage?.closest('.ludory-narrative');
    if (!stage) return false;
    if (!image?.src) {
      stage.removeAttribute('data-original-cg');
      stage.removeAttribute('data-original-cg-media');
      stage.removeAttribute('data-original-cg-composition');
      narrative?.removeAttribute('data-original-cg-composition');
      return false;
    }
    // Read the authored attribute first. During a responsive swap currentSrc
    // may still describe the previous resource until the new PNG loads; using
    // it here can make the MutationObserver write the same src repeatedly.
    const imageUrl = image.getAttribute('src') || image.currentSrc || image.src;
    const currentFile = decodeURIComponent(new URL(imageUrl, doc.baseURI).pathname.split('/').pop() || '');
    const mediaFile = originalCgDesktopMediaForSource(image.dataset.originalCgDesktopMedia, currentFile);
    const viewportWidth = doc.defaultView.innerWidth;
    const sourceFile = originalCgSource(mediaFile, viewportWidth);
    const sourceMode = originalCgMobileMode(mediaFile, viewportWidth);
    const sourceUrl = new URL(`../../assets/${sourceFile}`, import.meta.url).href;
    if (currentFile !== sourceFile) image.src = sourceUrl;
    const composition = originalCgComposition(mediaFile);
    image.dataset.originalCgDesktopMedia = mediaFile;
    stage.dataset.originalCg = 'true';
    stage.dataset.originalCgMedia = mediaFile;
    stage.dataset.originalCgSource = sourceFile;
    stage.dataset.originalCgSourceMode = sourceMode;
    stage.dataset.originalCgMobileFallback = sourceMode === 'desktop-fallback' ? 'true' : 'false';
    stage.dataset.originalCgComposition = composition;
    if (narrative) narrative.dataset.originalCgComposition = composition;
    stage.style.setProperty('--original-cg-backdrop', `url("${sourceUrl}")`);
    return true;
  }
  function resyncCgBackdrop() {
    let attempts = 0;
    const retry = () => {
      const synced = syncCgBackdrop();
      stageContinuity.sync();
      if (synced || attempts++ >= 12) return;
      doc.defaultView.requestAnimationFrame(retry);
    };
    retry();
  }
  if (doc.defaultView.MutationObserver) {
    const visualObserver = new doc.defaultView.MutationObserver(resyncCgBackdrop);
    visualObserver.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    resyncCgBackdrop();
  }
  root.addEventListener('load', event => {
    if (event.target?.matches?.('.ludory-narrative__cg, .ludory-narrative__background, .ludory-narrative__portrait')) resyncCgBackdrop();
  }, true);
  let resizeFrame = 0;
  doc.defaultView.addEventListener('resize', () => {
    if (resizeFrame) return;
    resizeFrame = doc.defaultView.requestAnimationFrame(() => {
      resizeFrame = 0;
      resyncCgBackdrop();
    });
  }, { passive: true });

  menu.addEventListener('click', showMenu);
  home.querySelector('[data-ui="continue-story"]').addEventListener('click', hideMenu);
  home.querySelector('[data-ui="new-story"]').addEventListener('click', () => {
    if (doc.defaultView.confirm(uiStrings().restartConfirm)) {
      doc.querySelector('#restart')?.click();
    }
  });
  home.querySelector('[data-ui="settings"]').addEventListener('click', () => {
    const settings = home.querySelector('[data-ui="settings-panel"]');
    settings.hidden = !settings.hidden;
  });
  for (const size of ['normal', 'large']) {
    home.querySelector(`[data-ui="${size}-text"]`).addEventListener('click', () => {
      doc.body.dataset.readingSize = size;
      try { doc.defaultView.localStorage.setItem(storageKey, size); } catch { /* UI-only preference */ }
      doc.defaultView.requestAnimationFrame(() => readerPages.repaginate());
    });
  }

  const readerPages = installReaderPagination({ root, document: doc, isMenuOpen: () => menuOpen });

  function advance() {
    return readerPages.advance();
  }

  root.addEventListener('click', event => {
    if (event.target?.closest?.('.ludory-narrative') &&
        mayAdvanceFromTarget(event.target) && !readerPages.shouldIgnoreTap()) advance();
  });
  doc.addEventListener('keydown', event => {
    if (!['Enter', ' ', 'Spacebar', 'ArrowRight'].includes(event.key) || event.repeat ||
        event.altKey || event.ctrlKey || event.metaKey || menuOpen ||
        !mayAdvanceFromKeyboardTarget(event.target) || !mayAdvanceFromKeyboardTarget(doc.activeElement)) return;
    if (advance()) event.preventDefault();
  });

  // Keep Studio's title ownership, but remove the engine suffix from visible prose.
  if (storyTitle && doc.defaultView.MutationObserver) {
    const normalize = () => {
      const title = originalReaderTitle(storyTitle.textContent);
      if (title !== storyTitle.textContent) storyTitle.textContent = title;
    };
    new doc.defaultView.MutationObserver(normalize).observe(storyTitle, { childList: true, characterData: true });
    normalize();
  }

  showMenu();
  if (start !== null) return start();
}

// Presentation is imported by the authored story export, before the managed
// entrypoint calls startNarrative(). This is UI-only, with no graph or save writes.
if (typeof document !== 'undefined' && document.querySelector('#game')) {
  void installOriginalGameUi({ document }).catch(error => {
    const status = document.querySelector('#status');
    if (status) status.textContent = error.message;
  });
}
