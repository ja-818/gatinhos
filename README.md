# Miaulua

[Play Miaulua](https://ja-818.github.io/gatinhos/)

An untimed hidden-kitten game in Brazilian Portuguese. Explore twelve paintings in twelve different styles. Each has eight naturalistic kittens and twelve cats hidden in shadows, textures, reflections and ornaments.

Drag in any direction and pinch, double-tap or scroll to zoom. Tap the little map to see where you have explored, jump to a location or view the whole painting. Dica indicates a cat with a ring or an arrow at the edge of the screen while leaving the camera still. Found cats fly to the bag unless reduced motion is enabled. Open the sound menu to switch on the ambience for each painting or mute the meows. Tap a portrait in Álbum to revisit its hiding place.

The game saves locally in your browser. Earlier finds from the first edition appear in a separate album on the same device and browser. The new paintings start fresh. Replaying a painting keeps your collection. Add the game to your home screen and let the first download finish to play offline. Clearing site data also clears the collection.

## Development

This is a static site with no runtime dependencies. From the repository root run

```sh
python3 -m http.server 4832 --bind 127.0.0.1 --directory site
```

Use a fresh browser context with `/?dev` to skip service worker registration. The Pages workflow checks world data and assigns each main commit a new cache version.

## Checks

Use Node 22 or newer. `node --test` checks the number of paintings, styles, sounds, names, coordinates, target separation and assets.

For a full mobile touch run, serve the game on port 4832 and run

```sh
npm ci
npm run play
```

Set `CHROMIUM` for a browser outside /usr/bin/chromium or `URL` to test a deployment. Screenshots go in shots/. The test uses a fresh browser profile and checks the previous collection, touch gestures, saved exploration, stationary hints, the flight to the bag, Web Audio, all 240 finds, completion, replay, saved state and offline play.

## Art and audio

See [the art prompts and asset paths](ART.md). The game draws cat contours with material effects in site/paint.js and crops the painted details for the album. Meows and soundscapes are synthesized locally with Web Audio in site/audio.js. Cormorant Garamond and DM Sans are bundled under the SIL Open Font License in site/fonts.
