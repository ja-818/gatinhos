# Miaulua

[Play in your browser](https://ja-818.github.io/gatinhos/)

A Brazilian Portuguese hidden-kitten game. Every world has 20 kittens. Drag to explore and pinch, double-tap or scroll to zoom. Tap the score for the star goals. The album keeps every kitten you collect, even on a replay.

The game saves locally in the browser. Add it to your home screen and let the first download finish to play offline. Clearing site data also clears the collection.

## Development

The game is a static site with no runtime dependencies. Serve the site directory over localhost or HTTPS. For example, from the repository root run
```sh
python3 -m http.server 4831 --bind 127.0.0.1 --directory site
```
Use `/?dev` with a fresh browser context to skip service worker registration during development. The Pages workflow checks the world data and assigns each main commit a new cache version.

## Checks

Use Node 22 or newer. `node --test` checks kitten counts, names, coordinates, separation and assets.

For a full touch run, serve the game on port 4831 and run
```sh
npm ci
npm run play
```
Set `CHROMIUM` for a browser outside /usr/bin/chromium or `URL` to test a deployment. Screenshots go in shots/. The test uses a fresh browser profile and checks touch gestures, Web Audio, 240 finds, completion, replay, saved state and offline play.

## Art and audio

See [the art prompts and asset paths](ART.md). Meows and chimes are synthesized locally with Web Audio in site/audio.js. Baloo 2 and Nunito are bundled under the SIL Open Font License in site/fonts.
