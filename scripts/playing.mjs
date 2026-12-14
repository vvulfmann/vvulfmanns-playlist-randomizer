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

/**
 * Add the toggle to the Currently Playing part and apply the saved state. Safe to repeat: it reuses its own bar.
 * With nothing playing there is nothing to fold, so the bar goes away and the part is left alone.
 * @param {HTMLElement} element   The directory's element
 */
export function decoratePlaying(element) {
  const part = element?.querySelector(PART);
  if ( !part ) return;
  const count = part.querySelectorAll(".sound").length;
  let bar = part.querySelector(".vpr-playing-toggle");
  if ( !count ) {
    bar?.remove();
    part.classList.toggle("vpr-playing-collapsed", false);
    return;
  }
  if ( !bar ) {
    bar = document.createElement("button");
    bar.type = "button";
    bar.classList.add("vpr-playing-toggle");
    bar.dataset.action = "togglePlaying";
    part.prepend(bar);
  }
  const collapsed = isPlayingCollapsed();
  part.classList.toggle("vpr-playing-collapsed", collapsed);
  bar.setAttribute("aria-expanded", String(!collapsed));
  const title = game.i18n.localize("VPR.Playing.Title");
  const icon = collapsed ? "fa-chevron-right" : "fa-chevron-down";
  bar.innerHTML = `<i class="fa-solid ${icon}" inert></i> <span>${title} (${count})</span>`;
  bar.dataset.tooltip = collapsed ? "VPR.Playing.Expand" : "VPR.Playing.Collapse";
}

/**
 * Click on the toggle: flip and save the state, then redraw the bar.
 * @this {PlaylistDirectory}
 */
export async function onTogglePlaying() {
  await game.settings.set(MODULE_ID, COLLAPSED_SETTING, !isPlayingCollapsed());
  decoratePlaying(this.element);
}
