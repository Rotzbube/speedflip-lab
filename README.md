# Speedflip Lab

Master your Rocket League speedflips directly in your browser. No BakkesMod or game installation required for standalone input practice.

[![Launch Speedflip Lab](https://img.shields.io/badge/PLAY_NOW-Speedflip_Lab-00C853?style=for-the-badge)](https://rotzbube.github.io/speedflip-lab/)

## Train on a second monitor or on its own

- Keep the trainer visible on your second monitor while Rocket League runs on the first. Connect your controller, match your in-game bindings, and practice in Free Play or kickoff training. If inputs stop, refocus the browser and check controller detection.
- You can also practice with just your controller, without running Rocket League. Try the demo to understand the measurements.

## Features

- Live analog stick visualization, dodge-angle analysis, flip-cancel timing and first-jump analysis
- Free practice and kickoff modes, customizable bindings and settings
- Session statistics, input timeline and CSV export
- Trainer available in 10 languages
- Web learning lab with an interactive Octane 3D blueprint and speedflip animation, synchronized controller visualization, manual playback, direction selection and scroll control
- Trainer and learning lab available in all 10 languages
- Embedded YouTube tutorial in enhanced privacy mode (loads automatically; playback starts on request). The player connects to YouTube/Google; see the website’s privacy notice.

## Offline trainer

[Open or save the standalone offline HTML](https://rotzbube.github.io/speedflip-lab/offline.html), or use the **Download offline trainer** link on the website. Save the file locally and open it in a compatible desktop browser (Chrome or Edge recommended). The offline file includes the same trainer, translations and settings logic, but no learning lab, 3D asset, embedded video or analytics. No additional files or internet connection are required for practice. Browser and controller support can vary.

## Development

The static website is served by GitHub Pages from this repository. No build is required to serve the web version.

- `index.html`: web page and shared trainer markup
- `css/trainer.css` / `css/lab.css`: shared trainer and web-only styles
- `js/translations.js` / `js/trainer.js`: shared localization and trainer logic
- `js/lab-translations.js` / `js/animation.js`: web learning lab
- `js/analytics.js`: production-only analytics
- `assets/octane.glb`: locally hosted geometry-only model; see [asset attribution](assets/octane.LICENSE.md)
- `offline.html`: generated standalone trainer; do not edit directly

After changing the shared markup, trainer CSS, translations or trainer JavaScript, regenerate the offline file using Node.js (no dependencies):

```sh
node scripts/build-offline.mjs
node scripts/build-offline.mjs --check
```

Check changed JavaScript with `node --check path/to/file.js` and test both versions in a browser before publishing.

## Support the project

Enjoying Speedflip Lab? Consider supporting its development.

[![Ko-fi](https://img.shields.io/badge/Support_me_on-Ko--fi-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/rotzbubedev)

## Credits

The Octane model is [Octane – Rocket League Car by Jako](https://sketchfab.com/3d-models/octane-rocket-league-car-9910f0a5d158425bbc7deb60c7a81f69), with CC BY 4.0 attribution recorded in [assets/octane.LICENSE.md](assets/octane.LICENSE.md). Speedflip Lab repacks its geometry without textures and uses custom blueprint shading and schematic animation.

Speedflip Lab is an independent fan project and is not affiliated with Psyonix or Epic Games. Timing measurements are based on browser controller inputs and may differ from actual in-game measurements.
