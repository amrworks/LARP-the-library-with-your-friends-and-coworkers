# LARP the library with your friends and coworkers

A private, camera-free place to focus. Start with a quiet desk of your own; the project will grow into a self-hosted coworking library for friends, study groups, classrooms and teams.

**Status: personal alpha source code, not a finished release.** No multiplayer server or production installer has been verified yet. No central accounts or telemetry.

## Try the alpha

Install Node.js 22.12+ (Node 24 recommended for development) and run:

```sh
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

See [ROADMAP](docs/ROADMAP.md) and [architecture](docs/ARCHITECTURE.md). Contributions are welcome, but the initial priority is verifying the personal experience and packaged desktop behavior. Do not expose a server to the internet until the multiplayer security gates are complete.
