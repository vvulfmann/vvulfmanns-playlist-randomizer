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

const FLIP = {up: "down", down: "up", left: "right", right: "left"};
const DIRECTION = /\bfa-(?:caret|chevron|angle|arrow)-(up|down|left|right)\b/;

/**
 * The arrow icon classes for our toggle, read from core's own volume controls toggle so the two match: the same
 * icon, in the direction it points when that section is in the same state (open or folded). The volume controls
 * only show one state at a time, so for the other state the arrow points the opposite way.
 * @param {HTMLElement} element
 * @param {boolean} collapsed   Whether our list is folded
 * @returns {string}
 */
function arrowClasses(element, collapsed) {
  const toggle = element.querySelector('[data-action="volumeExpand"]');
  const icon = toggle && [toggle, ...toggle.querySelectorAll("i")].find(el => DIRECTION.test([...el.classList].join(" ")));
  if ( !icon ) return `fa-solid fa-chevron-${collapsed ? "down" : "up"}`;
  // Core's arrow also carries "expand", which its own stylesheet may turn with the section's state; ours is set by hand.
  const classes = [...icon.classList].filter(c => !["expand", "vpr-playing-arrow"].includes(c)).join(" ");
  const volumeCollapsed = ui.playlists?._volumeExpanded === false;
  if ( volumeCollapsed === collapsed ) return classes;
  return classes.replace(DIRECTION, (match, dir) => match.replace(dir, FLIP[dir]));
}

/**
 * Turn core's "Currently Playing" title row into the toggle, like the volume controls' title: an arrow on the left,
 * inline with the title. Core's pin button (which only moves the list above or below the playlists) is hidden.
 * Everything after the title row, up to the part's edge, is folded away when collapsed.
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
  arrow.className = `vpr-playing-arrow ${arrowClasses(element, collapsed)}`;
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
  if ( decorateHeader(element, part, collapsed, count) ) return;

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
  bar.innerHTML = `<i class="${arrowClasses(element, collapsed)}" inert></i> <span>${title} (${count})</span>`;
}

/**
 * Click on the toggle: flip and save the state, then redraw the bar.
 * @this {PlaylistDirectory}
 */
export async function onTogglePlaying() {
  await game.settings.set(MODULE_ID, COLLAPSED_SETTING, !isPlayingCollapsed());
  decoratePlaying(this.element);
}
