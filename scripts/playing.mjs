import {MODULE_ID} from "./config.mjs";

export const COLLAPSED_SETTING = "playingCollapsed";

const PART = '[data-application-part="playing"]';
/**
 * A toggle that folds core's Currently Playing list away, so a long list can't push the playlists off screen.
 * The choice is a client setting, so each user keeps their own, across reloads.
 *
 * The toggle is a bar of our own at the top of core's "playing" part. Collapsing hides everything in the part
 * except that bar (see styles/randomizer.css), so it doesn't depend on core's markup inside the part.
 */

/** Register the per-client setting. Call from the init hook. */
export function registerPlayingSetting() {
  game.settings.register(MODULE_ID, COLLAPSED_SETTING, {
    scope: "client",
    config: false,
    type: new foundry.data.fields.BooleanField({initial: false})
  });
}

export const isPlayingCollapsed = () => !!game.settings.get(MODULE_ID, COLLAPSED_SETTING);

const PIN = '[data-action="pinCurrentlyPlaying"]';

/**
 * The arrow is core's own: one up-arrow that its stylesheet turns half way round when a section opens (so open
 * points down, folded points up), with a short animation. Core's rule is scoped to its own sections, so ours is in
 * styles/randomizer.css.
 */
const ARROW = "fa-solid fa-angle-up";

/**
 * Turn core's "Currently Playing" title row into the toggle, like the volume controls' title: an arrow on the left,
 * inline with the title. Core's pin button (which only moves the list above or below the playlists) is hidden.
 * Everything after the title row, up to the part's edge, is folded away when collapsed, sliding shut like the
 * volume controls when the part is just the title row and the list.
 * @param {HTMLElement} element   The directory's element
 * @returns {HTMLElement|null}   The title row, or null if core's markup has no pin button to find it by.
 */
function decorateHeader(element, part, collapsed, count) {
  const pin = part.querySelector(PIN);
  const head = pin && (pin.closest("header") ?? pin.parentElement ?? pin.parent);
  if ( !head ) return null;
  head.classList.add("vpr-playing-head");
  head.dataset.action = "togglePlaying";
  head.setAttribute("role", "button");
  head.setAttribute("tabindex", "0");
  head.setAttribute("aria-expanded", String(!collapsed));
  // A header isn't natively a button, so give it the keys a button answers to.
  if ( !("vprKeys" in head.dataset) ) {
    head.dataset.vprKeys = "";
    head.addEventListener("keydown", event => {
      if ( (event.target !== head) || ![" ", "Enter"].includes(event.key) ) return;
      event.preventDefault();
      onTogglePlaying.call({element});
    });
  }
  for ( let el = head; el && (el !== part); el = el.parentElement ?? el.parent ) el.classList.add("vpr-keep");
  let arrow = head.querySelector(".vpr-playing-arrow");
  if ( !arrow ) {
    arrow = document.createElement("i");
    arrow.classList.add("vpr-playing-arrow");
    head.prepend(arrow);
  }
  arrow.className = `vpr-playing-arrow ${ARROW}`;
  let badge = head.querySelector(".vpr-playing-count");
  if ( !badge ) {
    badge = document.createElement("span");
    badge.classList.add("vpr-playing-count");
    head.append(badge);
  }
  badge.textContent = ` (${count})`;
  return head;
}

/**
 * Put the list in the same two wrappers core's volume controls use (an "expandable" grid around a clipping
 * "wrapper") so it can slide shut the same way: the grid's one row goes between 1fr and 0fr (see randomizer.css).
 * Done only when the part is just the title row and the list, so nothing else gets caught in the slide.
 * @returns {boolean}   Whether the list now slides
 */
function wrapList(part, head) {
  let [first, second, ...rest] = [...part.children];
  if ( (first !== head) || !second || rest.length ) return false;
  if ( second.classList.contains("vpr-expandable") ) return true;
  if ( !second.classList.contains("playlist-sounds") ) return false;
  const expandable = document.createElement("div");
  expandable.classList.add("vpr-expandable");
  const wrapper = document.createElement("div");
  wrapper.classList.add("vpr-wrapper");
  second.after(expandable);
  expandable.append(wrapper);
  wrapper.append(second);
  return true;
}

/**
 * Add the toggle to the Currently Playing part and apply the saved state. Safe to repeat.
 * With nothing playing there is nothing to fold, so the part is left alone.
 * @param {HTMLElement} element   The directory's element
 */
export function decoratePlaying(element) {
  const part = element?.querySelector(PART);
  if ( !part ) return;
  const count = part.querySelectorAll(".sound").length;
  const collapsed = !!count && isPlayingCollapsed();
  part.classList.toggle("vpr-playing-collapsed", collapsed);
  if ( !count ) return;
  const head = decorateHeader(element, part, collapsed, count);
  if ( head ) {
    part.classList.toggle("vpr-playing-slides", wrapList(part, head));
    return;
  }

  // Fallback if core's title row can't be found: a bar of our own at the top of the part.
  let bar = part.querySelector(".vpr-playing-toggle");
  if ( !bar ) {
    bar = document.createElement("button");
    bar.type = "button";
    bar.classList.add("vpr-playing-toggle", "vpr-keep");
    bar.dataset.action = "togglePlaying";
    part.prepend(bar);
  }
  bar.setAttribute("aria-expanded", String(!collapsed));
  const title = game.i18n.localize("VPR.Playing.Title");
  bar.innerHTML = `<i class="vpr-playing-arrow ${ARROW}" inert></i> <span>${title} (${count})</span>`;
}

/**
 * Click on the toggle: flip and save the state, then redraw the bar.
 * @this {PlaylistDirectory}
 */
export async function onTogglePlaying() {
  await game.settings.set(MODULE_ID, COLLAPSED_SETTING, !isPlayingCollapsed());
  decoratePlaying(this.element);
}
