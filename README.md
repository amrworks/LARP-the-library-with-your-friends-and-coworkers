# LARP the library with your friends and coworkers

Work at a private desk or invite people into a shared reading room. Friends can join from a browser, choose desks, follow the host’s focus timer and pin a reading plan for the next session.

## Work together

On Windows, open **Work together**, choose a trusted private network, and select **Open shared library**. Use **Enter as host** for your own seat and **Copy guest link** for everyone else. The Desk Strip can follow the shared clock while you work in another app. A dedicated Node or Docker host can keep a room available after your desktop closes. [Hosting instructions](docs/HOSTING.md)

**Status: coworking beta.** Windows CI installed the app and verified startup and SQLite recovery for both the installed and portable editions. The alpha ZIP below predates shared rooms. Physical multi-monitor and separate-device LAN acceptance are pending. No central accounts or telemetry.

## Download for Windows

[![Download Windows alpha (ZIP)](https://img.shields.io/badge/Download-Windows%20alpha%20%28ZIP%29-795c3c?style=for-the-badge&logo=windows)](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/actions/runs/46155967037/artifacts/15267652709)
[![All releases](https://img.shields.io/badge/GitHub-Releases-24292f?style=for-the-badge&logo=github)](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/releases)

The alpha ZIP is a GitHub Actions artifact (GitHub sign-in required; expires). It contains unsigned portable and installer candidates plus SHA-256 checksums. Extract it before use. These are development candidates, not a production release.

Once a reviewed release is published, the following permanent direct download URLs will resolve to the latest stable release (they do not work yet):

- [Windows portable EXE — no installation](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/releases/latest/download/LARP-Library-Portable.exe)
- [Windows installer EXE](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/releases/latest/download/LARP-Library-Setup.exe)

No Node.js installation is required for packaged builds.

## Try the alpha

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
- Private editable checkout tasks, notebook, validated backup restore, confirmed data clearing, recent session history, and daily focus totals.
- Local rain and brown noise, three room palettes, palette import/export, and a personal library passport.
- Desktop Desk Strip, tray and shortcuts.
- File-backed personal SQLite state in an Electron utility process; browser preview uses local storage.

Close the main window to keep the library in the tray; choose Quit to exit. Click-through mode can be disabled from the tray or Ctrl+Shift+G. Ctrl+Shift+O toggles the Desk Strip. Ctrl+Shift+Space starts or pauses the timer.

Data is local, stored in the OS user-data directory, or in `larp-library-data/` beside a portable executable. Confirmed running time is checkpointed every 30 seconds; uncertain elapsed time after a crash is not credited. Browser preview data is separate.

## Roadmap

See [ROADMAP](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/blob/build/personal-library/docs/ROADMAP.md), [architecture](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/blob/build/personal-library/docs/ARCHITECTURE.md) and [Codex handoff](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/blob/build/personal-library/docs/CODEX_HANDOFF.md). Contributions are welcome, but the initial priority is verifying the personal experience and packaged desktop behavior. Use a trusted private network for desktop hosting. See the hosting guide for HTTPS reverse-proxy configuration.
