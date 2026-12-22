# HilbertsWardrobe Folder: Master Index

| File / folder | What it is |
|---|---|
| `Hilberts_Wardrobe.html` | **Play this.** One self-contained file (1.05 MB). Double-click to open in Chrome or Safari. Works offline. |
| `web/` | **Put this on your server.** The same game as a small website: 14 files, 1.25 MB. Installs like an app and works offline over HTTPS. |
| `00_Master_Index.md` | This file: index and summary. |
| `docs/Server_Setup.md` | How to put `web/` on a server, with tested Caddy and nginx settings. |
| `docs/Game_Design_Document.md` | How the game, the counting, the numbering and the 3D clothes work, with the design choices. |
| `docs/Adding_Garments.md` | How to add a garment, colour or cloth (one line of text each) and rebuild. |
| `docs/screenshots/` | 9 screenshots: front door to finished outfit, the five-paths view, and phones upright and sideways. |
| `source/` | Readable source. Rebuild with `npm install`, then `node build.mjs`. |
| `tests/` | Four automated tests: the maths, the 3D clothes, a full playthrough, and the website used like a phone. |

### Source files

| File | Contents |
|---|---|
| `source/data_wardrobe.js` | 189 garments, one line each, plus 48 colours and the patterns, cloths and cuts |
| `source/engine.js` | Exact counting, ticket numbers, colour matching, outfit names and notes |
| `source/tailor.js` | The figure and every garment, cut to fit over whatever is underneath |
| `source/cloth.js` | The cloth: patterns, weaves and shine, drawn by formula |
| `source/mesh_kit.js` | Small 3D modelling kit, shared with Hilbert's Kitchen |
| `source/wall.js`, `stage.js`, `materials.js` | The endless wall, the mirror, the curtain and plinth, the lighting |
| `source/strands.js`, `icons.js`, `audio.js` | Path threads, line icons, live sound |
| `source/main.js`, `template.html`, `styles.css` | Screens, input, camera, layout |
| `source/device.js`, `mobile.css` | Phones and tablets: layouts, turning sideways, back button, carrying on after a break, sending a link |
| `source/sw.js`, `site.json`, `web_files/` | Offline copy, the website's name and colours, its icons and preview picture |
| `source/build.mjs` | Makes both the single file and `web/` |

---

## Summary: Hilbert's Wardrobe (v1.1, 22 Dec 2026)

An endless cloakroom of lit alcoves, each holding something to wear. Pick a piece and see it on a figure in the mirror. Walk right to the next wall and repeat until the curtain opens on a finished 3D outfit.

### The numbers

| Setting | Pieces to start from (garment × colour × pattern × cloth × cut) | Outfits with 5 pieces |
|---|---|---|
| Everything | 4,087,200 | 11.7 octillion (10^27) |
| Womenswear | 3,958,176 | 10.6 octillion |
| Menswear | 2,946,912 | 2.35 octillion |
| Hot day | 3,533,760 | 8.83 octillion |
| Cold day | 3,325,344 | 5.21 octillion |

Orders count separately: shirt then jeans is a different path from jeans then shirt.

### How choices narrow

| Pick (of 5) | Typical choices on the wall |
|---|---|
| 1 | 3,325,344 |
| 2 | 834,176 |
| 3 | 438,280 |
| 4 | 85,694 |
| 5 | 18,000 |

These are the middle values from 700 test games, across all settings.

### How storage was solved

| Problem | Answer |
|---|---|
| Too many outfits to store | None is stored. Every outfit has one **ticket number**, and the number alone brings back the same clothes. |
| Too many pictures | There are no picture files. Clothes are sewn by code when you look at them. |
| Saved favourites | The lookbook saves only ticket numbers, roughly 30 bytes per 5-piece outfit. |

### Controls

| Input | Action |
|---|---|
| Drag, scroll or arrow keys | Move along the wall. Each row is a part of the outfit |
| Space | Spin to a random alcove |
| Enter, or click the lit alcove | Put it on and walk right |
| Backspace, or a past pick in the bottom rail | Go back |
| Arrows on the ticket's four dials | Change colour, pattern, cloth and cut. Hold an arrow to run through the list, or swipe the word |
| 1 to 4, then ← → | The same dials from the keyboard. Esc returns to the wall |
| Button on the mirror | Change the figure: Straight, Curved, Broad, Full |
| P, or "See 5 paths" | Five whole pathways, from here to the curtain |
| / | Search for a garment |
| Drag on a finished outfit | Turn the figure |

### On phones and tablets

| Feature | What it does |
|---|---|
| Upright | Wall and mirror on top, ticket under your thumb |
| Sideways | Wall and mirror on the left, ticket on the right. You can turn the phone in the middle of a game |
| Carry on | Close the page part-way and the front door offers to pick up where you were |
| Back button | Closes a window first, then goes to the front door |
| Notches and home bar | Buttons stay clear of them |
| Slower phones | Smaller shadows and fewer kept pictures. Resolution drops if frames run slow |

### Rules worth knowing

| Rule | Detail |
|---|---|
| One of each | A filled place closes its row. A one-piece fills the top and the bottoms. |
| Whole outfits | Top and bottoms, or a one-piece, plus shoes. |
| Weather and dress code | A puffer coat puts beach things away. A dinner jacket puts gym things away. |
| Colours | 48 to start, then 16, 10, 7, 5, 4 and 3, chosen to go with what is worn |
| Never zero | There is always room for one more badge. |
| Truly endless | Ticket 1, ticket 2, ticket 3 and so on each work. This copy accepts numbers up to 300 digits. |

### Tests run

| Check | Result |
|---|---|
| Ticket → outfit → ticket, up to 300 digits | 622 of 622 match |
| Outfit → ticket → outfit | 500 of 500 match |
| Exact count against brute force | 15 of 15 match |
| Outfits left shrink at every pick | 700 of 700 games |
| Choices on the wall never rise | 0 rises in 3,031 steps |
| Garments sewn in different patterns, cloths and cuts | 1,943 models, no errors |
| Random outfits of 2 to 14 pieces on all four figures | 400 outfits, no errors |
| Scripted playthrough: search, dials, mirror, keyboard, mouse, back, curtain, keep dressing, five paths, tickets, lookbook, settings | All 25 steps pass |
| Website copy used like a phone, in Chrome: loading from a sub-folder, touch, sideways, back button, carry on, links, offline, install | All 16 steps pass |
| The same in Safari's engine (WebKit), without offline and install | All 13 steps pass |
| Screens from 320 × 568 to 1440 × 900, upright and sideways | Looked at one by one |
| Caddy 2.10.2 and nginx 1.24.0 with the settings in `docs/Server_Setup.md` | It loads and plays over HTTPS |
| Clean install and rebuild from `source/` | Identical files |
| A real phone, your own server, and frame rate on real hardware | **Not tested.** Testing ran without a graphics card, on phone-sized screens in desktop browsers. |

### Good to know

- Adding or removing garments, colours or cloths renumbers the tickets. Copy the folder first if you have favourites.
- Some layered outfits still show small overlaps, for example a hood under a poncho.
- The temperature on the finished card is an estimate, for a gentle walk in dry, still air.
- Hilbert's Kitchen is a separate folder. Neither game needs the other.

### Version log

| Version | Date | Notes |
|---|---|---|
| 1.1 | 22 Dec 2026 | New `web/` folder for a server. Reworked phone layouts, upright and sideways. Carry on, back button, links, offline play. Ticket numbers are unchanged. |
| 1.0 | 22 Dec 2026 | First release |
