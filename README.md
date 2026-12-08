# Speedflip Lab

A free, browser-based Rocket League speedflip trainer. Practice dodge angle, flip cancel timing and first jump using a controller. No BakkesMod, game launch or installation required.

## Get started

Open `index.html` in Chrome or Edge, connect your controller via USB or Bluetooth, and press a controller button. Select your jump, boost and throttle buttons if your layout differs from the defaults. Choose Free Practice or Kickoff mode. Try the demo to see a sample input sequence.

## Features

- Live left-stick angle and target zones
- Dodge angle, flip cancel, first jump timing and jump hold measurements
- Free practice and kickoff modes
- Adjustable training targets, button bindings and calibration
- Input timeline, session statistics and CSV export
- Ten languages, English by default; language preference stored locally
- No backend, account, BakkesMod or Rocket League installation required

Languages: English, Deutsch, Français, Español, Português (Brasil), Italiano, العربية, Nederlands, Polski, Türkçe.

## Host on GitHub Pages

Upload `index.html` and `README.md` to the root of a public GitHub repository. In **Settings > Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save. No build step or dependencies are required.

## Limitations

This independent project measures observed controller inputs via the browser Gamepad API, not actual in-game physics or exact game ticks. Training targets are adjustable guidelines, not official engine limits. Timing may vary by browser, hardware, and system load. Training data is processed locally. The CSV schema is intentionally stable and English across languages.

Not affiliated with Psyonix or Epic Games.

## Support

If you find Speedflip Lab useful, you can support development on [Ko-fi](https://ko-fi.com/rotzbubedev).
