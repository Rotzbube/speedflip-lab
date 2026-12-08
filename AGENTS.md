# Speedflip Lab — development guidance

## Workflow
- Treat the repository as the source of truth. Inspect the current branch and relevant files before editing; do not reconstruct the website from chat history.
- Work on a separate branch and provide a reviewable diff or pull request. Do not merge to main or deploy without the maintainer's approval.
- Keep changes narrowly scoped. Avoid dumping complete source files, large translation dictionaries, or binary model data into task messages. Use targeted searches and scripted edits where possible.
- Report actual checks performed, remaining limitations, and changed files.

## Current site
- Static GitHub Pages site. Web markup is in index.html, shared trainer styles and logic are in css/trainer.css, js/translations.js and js/trainer.js. Web-only lab styles, localization, animation and analytics are separate files.
- offline.html is generated from the marked shared header/trainer markup and the shared CSS/JS by scripts/build-offline.mjs. Never hand-edit the generated file. Run node scripts/build-offline.mjs and node scripts/build-offline.mjs --check after any shared changes; test both variants.
- The offline file must remain self-contained and trainer-only, with no automatic network requests, analytics, video or 3D assets.
- The web learning lab and shared trainer support all ten languages. Preserve all translations and RTL support.
- Preserve controller detection, live stick visualization, speedflip angle/cancel/first-jump analysis, practice modes, settings, statistics and existing translations unless explicitly requested.
- Keep analytics behavior and privacy controls unchanged unless explicitly requested.
- Maintain GitHub Pages compatibility with the /speedflip-lab/ subpath and relative asset URLs.
- Google Search Console verification, robots.txt and the central sitemap are maintained in Rotzbube/rotzbube.github.io. Do not reintroduce a project-specific verification tag or sitemap; preserve this project's canonical URL and SEO metadata, including its favicon.

## Graphics and animation
- For Octane artwork or 3D assets, use only assets with verified permission for redistribution and record provenance/licensing. Keep large assets separate from authored source where possible, with an appropriate offline packaging strategy.
- The web-only GLB is hosted at assets/octane.glb. Keep its attribution in assets/octane.LICENSE.md and use same-origin loading. Show a clear loading/error state instead of a substitute car.
- Preserve working speedflip animation timing and behavior unless the task specifically changes it. Verify the landing is visible before the end of the scroll sequence when working on the scrolling animation.
- Do not silently substitute a different vehicle or claim that a model has been integrated without verifying its presence and rendering.

## Verification
- Check JavaScript syntax, relevant HTML and asset paths, and inspect the resulting diff.
- For UI changes, test the affected behavior in a browser (desktop, responsive layout and offline where applicable). Test with a real controller where available; otherwise disclose that hardware testing is outstanding.
- Avoid unrelated rewrites and unnecessary dependencies. Update README.md when user-facing behavior or build instructions change.

## User acceptance testing before merge
- For every user-facing change, include a direct link to the exact PR branch (or its ZIP archive), a short test checklist, and the expected result for each check. Prefer a local test before merging; never require publishing to production just to test.
- On Windows, open the PR's head branch on GitHub, choose Code > Download ZIP, and extract the archive. For shared trainer logic, open `offline.html` in Chrome or Edge, connect the controller, and test the changed behavior with real inputs. No build or server is required for this file. For web-only features, use the complete extracted folder instead.
- To test the full web version, open a terminal in the extracted folder and run `python -m http.server 8080` (Python required), then open `http://localhost:8080/` in Chrome or Edge. Do not rely on opening `index.html` directly from disk for GLB loading. Stop the server with Ctrl+C.
- Tailor the checklist to the change: controller inputs and attempt scoring, both practice modes, repeated attempts with held buttons and timing edge cases; for animation/layout changes, test scrolling, manual playback, both flip directions, screen sizes and affected languages including RTL. Check the browser console for errors where relevant.
- Verify the displayed version and tested branch/commit. State which automated, browser and physical-controller checks actually passed and which remain outstanding. If the user reports a failure on the public site, first verify that the PR was merged and GitHub Pages deployed the intended version; suggest Ctrl+F5 before proposing another fix.
- Keep PR descriptions in English, with at most three to five concise change bullets and a short test status. Give the maintainer concise test steps and the PR link in the chat. Merge only with explicit approval.

See [DEVELOPMENT.md](DEVELOPMENT.md) for file layout, build commands and test instructions.
