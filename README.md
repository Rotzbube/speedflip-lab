# Speedflip Lab

> [!IMPORTANT]
> **Speedflip Lab has moved to RL Mechanics Lab!**
>
> This is the original, legacy Speedflip Lab repository. The project is now continued as **RL Mechanics Lab**, where you can find the Speedflip trainer alongside Wall Dash, Chain Dash, Half Flip and Wave Dash trainers. All future development will take place in the new repository.
>
> **[Open RL Mechanics Lab](https://rotzbube.github.io/rl-mechanics-trainer/)** · [New GitHub repository](https://github.com/Rotzbube/rl-mechanics-trainer)
>
> The original trainer remains available below.

Master your Rocket League speedflips directly in your browser. No BakkesMod required, and no need to disable Easy Anti-Cheat (EAC). A game installation is not needed for standalone input practice.

Speedflip Lab only reads controller inputs through the browser's Gamepad API. It does not access or modify Rocket League or inject code into the game. Being able to practice with EAC enabled was one of the main reasons for creating this passion project. This is not an official approval by Epic Games or Psyonix.

[![Launch the original Speedflip Lab](https://img.shields.io/badge/LEGACY-Speedflip_Lab-65758B?style=for-the-badge)](https://rotzbube.github.io/speedflip-lab/)

## Train on a second monitor or on its own

- Keep the trainer visible on your second monitor while Rocket League runs on the first. Connect your controller, match your in-game bindings, and practice in Free Play or kickoff training. If inputs stop, refocus the browser and check controller detection.
- You can also practice with just your controller, without running Rocket League. Try the demo to understand the measurements.

## Features

- Live analog stick visualization, dodge-angle analysis, flip-cancel timing and first-jump analysis
- Free practice and continuous kickoff modes, customizable bindings and settings. Keep throttle or boost held between attempts; first-jump timing is scored only when a new start input is detected.
- Session statistics, input timeline and CSV export
- Web learning lab with an interactive Octane 3D blueprint and speedflip animation, synchronized controller visualization, manual playback, direction selection and scroll control
- Trainer and learning lab available in all 10 languages
- Embedded YouTube tutorial in enhanced privacy mode (loads automatically; playback starts on request). The player connects to YouTube/Google; see the website’s privacy notice.

Default training targets for classic diagonal speedflips: 22–38° dodge angle (yellow tolerance: 15–22° / 38–45°), cancel within 50 ms, and approximate kickoff first jump at 458–583 ms. Targets are adjustable and measure browser inputs, not in-game physics. See [training target rationale](DEVELOPMENT.md#training-targets).

## Offline trainer

[Open or save the standalone offline HTML](https://rotzbube.github.io/speedflip-lab/offline.html), or use the **Download offline trainer** link on the website. Save the file locally and open it in a compatible desktop browser (Chrome or Edge recommended). The offline file includes the same trainer, translations and settings logic, but no learning lab, 3D asset, embedded video or analytics. No additional files or internet connection are required for practice. Browser and controller support can vary.

## Support the project

Enjoying Speedflip Lab? Consider supporting its development.

[![Ko-fi](https://img.shields.io/badge/Support_me_on-Ko--fi-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/rotzbubedev)

## Credits

The Octane model is [Octane – Rocket League Car by Jako](https://sketchfab.com/3d-models/octane-rocket-league-car-9910f0a5d158425bbc7deb60c7a81f69), with CC BY 4.0 attribution recorded in [assets/octane.LICENSE.md](assets/octane.LICENSE.md). Speedflip Lab repacks its geometry without textures and uses custom blueprint shading and schematic animation.

Speedflip Lab is an independent fan project and is not affiliated with Psyonix or Epic Games. Timing measurements are based on browser controller inputs and may differ from actual in-game measurements.

[Developer documentation](DEVELOPMENT.md)
