# Changelog

All notable changes to VVulfmann's Playlist Randomizer. Each release's notes on GitHub (and on the Foundry
package listing) come from its section here.

## 0.2.9

### Changed

- **Longer gaps.** Each Frequency's Shortest Gap and Longest Gap settings now go up to 10 minutes (600 seconds),
  instead of 3 minutes. The defaults are unchanged.

## 0.2.8

### Changed

- Marked as verified for Foundry VTT v14.371.

## 0.2.7

### Fixed

- The Currently Playing arrow points the right way: down while the list is open and up while it's folded, the same as
  User Volume Controls.

### Changed

- The Currently Playing list now slides open and shut with the same animation as User Volume Controls.

## 0.2.6

### Fixed

- The arrow on the Currently Playing title now matches the one on the User Volume Controls title. It uses the same
  icon and points up when the list is open, instead of down.

## 0.2.5

### Added

- **Fold away the Currently Playing list.** With a long playlist of background sounds, the Currently Playing list
  could grow tall enough to push the playlists and their controls off screen. Its title now has an arrow on the
  left, like the volume controls, that collapses or expands the list, and the title shows how many sounds are
  playing. Each player's choice is remembered on their own computer, across reloads.

### Removed

- The pin button on Currently Playing, which only moved the list above or below the playlists.

## 0.2.4

### Fixed

- **No more hitch when a randomized sound plays.** Foundry used to stutter for a moment every time a randomized
  sound started or finished, because each one redrew the entire Playlists sidebar for every connected player. Now
  only the row for that sound changes, so play stays smooth even in worlds with a large playlist library.
- With several players connected, a randomized sound finishing now sends far fewer repeated updates: once one
  player's update arrives, the others stop sending theirs.

### Changed

- Verified on Foundry VTT v14 build 370.

## 0.2.3

### Fixed

- Deleting or editing a playlist in a compendium no longer stops randomized sounds in a world playlist that shares
  its IDs (for example, one imported from that compendium).

## 0.2.2

### Changed

- Simpler README focused on how the module behaves.

## 0.2.1

### Changed

- New module description.

## 0.2.0

### Added

- World settings under **Configure Settings**: the **Default Frequency** for new randomized sounds, and the shortest
  and longest wait for **Often**, **Sometimes** and **Seldom**.
- Changing a wait range re-rolls the waits already in progress at that frequency.

### Changed

- Default waits are now Often 15–30 s, Sometimes 30–60 s, Seldom 1–2 min.

## 0.1.1

- First release: **Randomize** playback for playlist sounds. A randomized sound plays, waits a random time, then
  plays again, in every playlist mode.
