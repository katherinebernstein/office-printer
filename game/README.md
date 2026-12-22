# Office Printer

You’re the fourth-floor copier at Dobbins & Pike. Dave needs a sign for the boardroom door. He has made the mistake of reaching for it.

## Play

[Play online](https://katherinebernstein.github.io/office-printer/) or open the standalone HTML file in a WebGL 2 browser with hardware acceleration. The standalone file includes the whole game and all 152 audio tracks (132 voice lines, 19 effects and ambience tracks, and one music track). A wide window gives the best view of people approaching from the sides. Title music is on by default. If the browser blocks autoplay, “Hold, Please” starts on the first click, tap or keypress. Press **M** to mute. Office ambience and effects begin with **Start shift**. Use **Pause → Graphics → Economy** if the rollers stutter.

Press **Space** to start the page. Wait until the display says **In reach**, then press **R**. Try the same trick a few times, or give Dave the page. Watch what Ruth writes down. There are three endings and 14 optional discoveries. Use **Service** to try the Work order, Printout or Desk pad layout. The game remembers your preference.

**How to get a reaction**

- Each ordinary visitor has five frustration bars. Jam a sheet or take it back as someone reaches to fill two. A fake fault, false chime, extra copy setting or sustained pause adds one. Mix actions for different lines. Try a chime with the rollers jammed.
- At five bars they give up after a few seconds. Feed a sheet in time and they can still get their page. Dave gets an extra beat to apologize after his third empty grab. Use **Next person** to send someone away immediately. In the board rush **Skip this job** drops just the current document.
- The meeting deadline has its own clock. When Martin from IT arrives, the timer waits for you to acknowledge the warning or make a choice. The office keeps score of the faults he witnesses. Two get you replaced. Watch the indicator as he walks away.

| Control | Action |
| --- | --- |
| Enter | Start shift |
| Space | Feed a sheet, pause it or resume it |
| R | Take back a moving or paused sheet |
| J | Jam the sheet at its current position |
| D | Play the job-complete chime |
| F | Open the fault picker or clear a warning |
| C | Cycle between 1, 2, 10 and 40 copies when available |
| Q | Open the queue during the board rush |
| L | Review the service list |
| P | See the live, itemized misery score |
| H / M | Show help / toggle sound |
| Esc | Pause, dismiss a panel or resume |
| S | Skip a quiet job |

The front panel also accepts clicks and taps. Select a particular fault or queued file on the display. Move the pointer toward the edges of the office to look around. The pause menu includes captions, separate music and sound switches, graphics quality and scene replay.

## Score and endings

Ruin as many days as you can and keep your job. The frustration bars measure a visitor’s patience. The **Misery** button shows your points for the whole shift. Tap it or press **P** to see every award so far. You get 50 points per jam or page snatched in reach, 100 per visitor pushed to five bars and 150 per job abandoned in frustration. Skipping a job earns nothing. Making Dave late earns 500. More elaborate pranks and the procedures people invent earn one-time bonuses.

The review adds **Office misery**, **Psychological damage** and **Job security**. The rating depends on the total. Keeping your job adds 500 points. A high score can still come with a pink slip. Sheets delivered and endings discovered are separate records.

| Outcome | How you get there | How the shift ends |
| --- | --- | --- |
| The reliable one | Pass IT without convincing Ruth that you need supervision. | You win. The reward is 4,278 extra pages for three floors. The review opens automatically after 12.5 seconds. **View review** skips the animation. |
| Permanent IT support | On Ruth’s last card, take the page back while Martin looks away. Print it cleanly when he returns. | You win and earn another 1,000 points. Feed the poster, then give Dave the yellow notice to tape to cardboard Martin. |
| Replacement | Let Martin confirm two faults. | You lose. Martin wheels you away. The office fades to black and your final review appears. |

The game saves your best score, discoveries, endings and scene checkpoints in browser storage when available. Choose a scene to replay it with the state you reached it in. Start shift restarts the morning and keeps discoveries. A different browser, port or file path can have a separate save. Old checkpoints still work. They only contribute points for events recorded at the time.

## Build the game

The `audio/` directory contains the compressed in-game clips and captions. No voice service account or API key is needed to play or rebuild.

Use Node.js (tested with 24) and npm. From the project root, run

```sh
cd game
npm ci
npm test
npm start
```

Open http://127.0.0.1:4377/ while the server runs. To use a different port on macOS or Linux, run `PORT=4380 npm start`. The server listens only on the loopback interface and serves the built page at the root.

Run `npm run build` to regenerate `game/dist/Office Printer.html` without starting the server. Run `npm run pages` to prepare the published copy in `docs/index.html`. The game embeds all assets. If you share the HTML, the recordings can be extracted from it.

## Source guide

- `src/shift.js` and `src/reactions.js` control the print queue, office routines, timing, discoveries and endings. `tests/` covers gameplay, interaction sequences, dialogue priority and walking paths.
- `src/score.js` calculates points and ratings. `review.js` and `review.css` display the live score, the promotion queue and the final equipment review.
- `src/standee.js` draws the poster tiles, corrugated standee and taped notice. `removal.js` follows the copier to the service exit.
- `src/director.js` coordinates the cast, props and camera. `walk.js` steers the actors around each other. `actor.js`, `hand.js` and `head.js` build and animate the character rigs. `tray.js` and `paper.js` synchronize the hands with the drawers and printed sheets.
- `src/kit.js`, `office.js`, `view.js` and `printer.js` build the WebGL scene, lighting, paper path, documents and tray camera.
- `src/audio.js` mixes the selected ElevenLabs dialogue, ambience, music and mechanical sounds using Web Audio. The dialogue signal drives mouth movement.
- `src/game.js`, `index.html`, `style.css`, `service.js` and `service.css` provide input, captions, menus, checkpoints and the service report.

The characters and set use original real-time models. A few movements can overlap nearby props.

Office Printer’s code is available under the [MIT License](../LICENSE). Artwork and audio are [excluded](../README.md#license). The standalone file also includes the licenses for Three.js and the fonts used on the service forms (Barlow Condensed, IBM Plex Sans, IBM Plex Mono and Patrick Hand).
