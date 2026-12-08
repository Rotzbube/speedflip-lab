# Development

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

## Training targets

The default profile is for classic diagonal speedflips, not directional air roll. Numerical targets are informed by [Tyni SpeedFlipTrainer](https://github.com/tynidev/SpeedFlipTrainer/blob/main/SpeedFlipTrainer/SpeedFlipTrainer.cpp) and its [recorded example](https://github.com/tynidev/SpeedFlipTrainer/blob/main/RecordedFlips/1.9677-23deg.csv). Speedflip Lab uses independently implemented browser input measurement.

- Dodge: 30° center, green 22–38° inclusive, yellow 15–22° and 38–45° excluding green endpoints, mirrored for left/right. Custom targets have a 7° tolerance on each side, bounded to 1–89°. Tyni measures the actual in-game dodge direction and truncates it to integer degrees; raw stick angle is not identical.
- Cancel: green up to 50 ms, yellow up to 75 ms by default. This is equivalent to 6 and 9 ticks at 120 Hz in Tyni. Speedflip Lab measures the first observed backward Y at or above 0.80 (Tyni uses processed pitch > 0.8); sideways deviation is optional coaching only.
- Kickoff first jump: approximate green 458–583 ms, yellow up to 42 ms outside either endpoint. Tyni's training-pack green region is 55 to <70 ticks at 120 Hz. A browser cannot detect the game countdown, so timing starts at a newly observed throttle/boost input and is omitted when both are held without a new start signal.
- First jump hold <=100 ms and first jump to dodge <=150 ms remain independent practice targets, not Tyni engine thresholds. Boost remains advisory.
- On upgrade, exact previous default target pairs (20–30°, 350–500 ms) and backward Y 0.75 migrate once; custom target pairs and controller mappings remain intact. Users may restore defaults manually.

See [AGENTS.md](AGENTS.md) for repository-specific development guidance.
