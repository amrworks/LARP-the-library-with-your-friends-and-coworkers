# LARP the library with your friends and coworkers

A private, camera-free place to focus. Start with a quiet desk of your own; the project will grow into a self-hosted coworking library for friends, study groups, classrooms and teams.

**Status: Windows coworking beta.** Friends can join a shared reading room from their browsers on a trusted private network. [Automated Windows checks passed](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/actions/runs/46158644029). Same-network testing on separate devices and multi-monitor testing are still pending. No central accounts or telemetry.

## Download for Windows

[![Download Windows Coworking Beta (ZIP)](https://img.shields.io/badge/Download-Windows%20Coworking%20Beta%20%28ZIP%29-795c3c?style=for-the-badge&logo=windows)](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/actions/runs/46158644029/artifacts/15268702109)
[![All releases](https://img.shields.io/badge/GitHub-Releases-24292f?style=for-the-badge&logo=github)](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/releases)

[Download the Windows coworking beta (ZIP)](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/actions/runs/46158644029/artifacts/15268702109). GitHub sign-in is required, and this download expires February 26, 2027. The ZIP contains an unsigned portable app, an unsigned installer, and SHA-256 checksums. Extract it before use. This is a development build.

Once a reviewed release is published, the following permanent direct download URLs will resolve to the latest stable release (they do not work yet):

- [Windows portable EXE — no installation](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/releases/latest/download/LARP-Library-Portable.exe)
- [Windows installer EXE](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/releases/latest/download/LARP-Library-Setup.exe)

No Node.js installation is required for packaged builds.

## Run from source

Install Node.js 22.12+ (Node 24 recommended for development) and run:

```sh
git clone -b build/personal-library https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers.git
cd LARP-the-library-with-your-friends-and-coworkers
npm install
npm test
npm run start
```

For a browser preview of the personal library, run `npm run dev`. To create Windows packaging candidates on Windows, run `npm run package:win`. Artifacts are generated in `release/` and must be tested before distribution. This is an unsigned development build; do not disable system protections.

## Included in the first vertical slice

- Original SVG reading room with eight selectable desks and lighting.
- Focus, break, and stopwatch modes; timestamp-based pause/resume and history.
- Private editable checkout tasks, notebook, data export, and daily focus totals.
- Two locally generated ambient noise settings.
- Desktop Desk Strip, tray and shortcuts.
- File-backed personal SQLite state in an Electron utility process; browser preview uses local storage.

Close the main window to keep the library in the tray; choose Quit to exit. Click-through mode can be disabled from the tray or Ctrl+Shift+G. Ctrl+Shift+O toggles the Desk Strip. Ctrl+Shift+Space starts or pauses the timer.

Data is local, stored in the OS user-data directory, or in `larp-library-data/` beside a portable executable. Confirmed running time is checkpointed every 30 seconds; uncertain elapsed time after a crash is not credited. Browser preview data is separate.

## Roadmap

See [ROADMAP](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/blob/build/personal-library/docs/ROADMAP.md), [architecture](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/blob/build/personal-library/docs/ARCHITECTURE.md) and [Codex handoff](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/blob/build/personal-library/docs/CODEX_HANDOFF.md). Contributions are welcome, but the initial priority is verifying the personal experience and packaged desktop behavior. Do not expose a server to the internet until the multiplayer security gates are complete.
