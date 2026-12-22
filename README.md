# Office Printer

**[Play Office Printer in your browser](https://katherinebernstein.github.io/office-printer/)**

It’s 8:52 on Tuesday at Dobbins & Pike. The company motto is *Fasteners · Adhesives · Solutions*. Dave has a board meeting in eight minutes. He needs one sheet of paper.

You’re the printer.

Press **Space** to feed the page. Wait for **In reach**, then press **R** to take it back. See how much misery you can cause before Martin from IT turns up. When he’s watching, you might want to work perfectly.

The game has three endings, fourteen discoveries and a service record the office would prefer you didn’t read. Progress is saved in your browser. For the best view, use a wide window with WebGL 2 enabled. Title music is on by default. If the browser blocks autoplay, “Hold, Please” starts on the first click, tap or keypress. Press **M** to mute. Office sounds begin with your shift.

[Controls and game guide](game/README.md) · [Download the standalone game](https://github.com/katherinebernstein/office-printer/raw/refs/heads/main/docs/index.html)

## Run locally

With Node.js and npm installed, run

```sh
cd game
npm ci
npm test
npm start
```

Open [the local game](http://127.0.0.1:4377/). The build includes the WebGL scene, music, sound effects, captions and voiced dialogue. It uses no external services at runtime.

## Build and publish

Run `npm run build` in `game/` for a self-contained `dist/Office Printer.html`. To update the GitHub Pages copy, run `npm run pages` and commit the regenerated `docs/index.html` alongside your changes. Pages serves the `docs/` directory on `main`.

## License

Office Printer’s source code, build tools, tests, and documentation are available under the [MIT License](LICENSE).

The artwork, music, voice recordings, and sound effects are excluded from the MIT license. They’re included so you can build and play the game locally. Use your own assets or obtain permission before redistributing them.

Three.js and the fonts retain their own licenses. The standalone game includes all of these notices.
