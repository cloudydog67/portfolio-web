# Cloudy · Pixel Sky Portfolio

A lightweight, mobile-optimized pixel-art portfolio website inspired by drifting clouds, open skies, and glowing night lights.

## Features

- **Automatic Time-of-Day Pixel Sky**: Syncs with the visitor's real local clock across **Dawn** (05:00–08:59), **Day** (09:00–16:59), **Dusk** (17:00–19:59), and **Night** (20:00–04:59), complete with dithered sky bands, multi-layer drifting pixel clouds, sun/crescent moon, twinkling stars, shooting stars, floating night lights, and a glowing distant skyline. Includes a manual **Auto / Dawn / Day / Dusk / Night** preview bar.
- **Tech Lab**: Filterable project showcase (`Web`, `Tools`, `Apps`), pixel toolkit stat bars, and inspect modal.
- **Art + Craft Studio**: Filterable gallery (`Pixel Art`, `Crafts`, `Studies`) with crisp procedural pixel previews and a detailed notes lightbox.
- **Cloudy Drift Mini-Game**: Touch- and keyboard-friendly pixel arcade game where you glide through the current time-of-day sky catching glowing night lights and golden lanterns while dodging grumpy storm clouds. Saves high scores in `localStorage` and synthesizes 0 KB chiptune SFX via the Web Audio API.
- **Built for Lag-Free Phones**:
  - Zero frameworks and zero heavy image bundles.
  - Low-resolution pixel canvases (`~300×180` sky, `320×200` game) scaled crisp with `image-rendering: pixelated` for tiny GPU fill-rate.
  - Background sky runs at a retro 20fps cadence, pauses when the tab is hidden, and supports an `FX:ECO` toggle + `prefers-reduced-motion`.
  - Mini-game automatically pauses when scrolled offscreen.

## Customizing Your Content

Open [`js/data.js`](js/data.js) to edit:
- `PROFILE`: your name, bio, handle, GitHub, and email.
- `TECH_SKILLS` & `TECH_PROJECTS`: add/edit your tech projects and links.
- `ART_CRAFT_ITEMS`: add/edit your artworks and crafts. You can also add an `image: 'assets/your-photo.jpg'` property to any item to display a real photo/artwork instead of the built-in pixel preview.

## Hosting on GitHub Pages

1. Open your repository on GitHub (`cloudydog67/portfolio-web`).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, pick `main` and `/ (root)`, and click **Save**.
4. Your site will go live at `https://cloudydog67.github.io/portfolio-web/`.
