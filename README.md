# The Parts Garden

A kawaii garden game for getting to know your inner parts, inspired by Internal Family Systems (IFS).

You play as **Self**, the sun. Your parts live in the garden: managers by the gate, firefighters at the well, exiles in the greenhouse. When a part gets activated it grows bigger and louder. Visit it from Self and offer compassion, curiosity and appreciation, and it settles down. Over time it comes to trust you, which unlocks deeper steps: asking for space, learning who it protects, witnessing, unburdening and inviting a new role.

It's a companion for IFS-informed self-exploration, not a replacement for therapy.

## Features

- Sprite builder: six fairy-tale creatures, eight colors, eight accessories, seven moods
- Visits: check how you feel toward a part first. If another part has blended, breathe and ask it to step back
- Trust levels (Stranger → Acquainted → Trusting → Ally → Free) that unlock new actions
- Journal of sightings and visits, system map, the 8 Cs of Self as a flower, badges, daily tending quests and streaks
- Therapy prep summary you can copy
- Works offline and installs to your phone's home screen

## Your data

On the web, everything is saved **only on your device**, in your browser. Nothing is sent anywhere. Use **Settings → Save a backup** now and then, and **Import a backup** to move your garden to another device.

When it runs inside Claude as an artifact, it saves to the artifact's private database instead, and the "Ask Claude" buttons work there.

## Put it online with GitHub Pages

1. Create a new repository on GitHub (for example `parts-garden`).
2. Upload everything in this folder to it (or `git push` it).
3. In the repository, go to **Settings → Pages**. Under **Build and deployment**, set **Source** to "Deploy from a branch", choose `main` and `/ (root)`, and save.
4. After a minute your garden is live at `https://YOUR-USERNAME.github.io/parts-garden/`.

The code is public in a public repository, but your parts and journal never leave your phone.

## Put it on your phone

- **iPhone:** open the link in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open the link in Chrome, tap the menu, then **Install app**.

## Files

- `index.html`: the page and its styles
- `js/sprites.js`: the creatures, the sun and the icons, all drawn in SVG
- `js/game.js`: the IFS-based game rules (levels, moods, actions, badges)
- `js/store.js`: saving (on the device, or in Claude)
- `js/app.js`: the screens
- `sw.js` and `manifest.webmanifest`: offline support and home-screen install
