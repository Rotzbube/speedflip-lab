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

See [AGENTS.md](AGENTS.md) for repository-specific development guidance.
