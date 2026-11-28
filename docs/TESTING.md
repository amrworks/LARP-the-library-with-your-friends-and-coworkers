# Verification gates

## Part 0: foundation

- Domain tests: npm test (no dependencies required).
- Native source syntax: npm run check:syntax.
- Install: npm install; a lockfile must be committed from a successful real install before release.
- Typecheck and bundle: npm run build.
- Native smoke: npm run smoke:desktop. Set LARP_SMOKE_DATA to a fresh disposable directory. Run electron . --smoke-restore against the same directory to verify persisted data.
- Windows packaging: npm run package:win; verify unpacked packaged runtime with the same two smoke flags using a different disposable directory.
- CI must not publish a GitHub release; artifacts are unsigned development candidates.

The smoke flags exercise Electron IPC, SQLite startup, persistent task data, and programmatic overlay/ghost state. They do not prove real pointer click-through, keyboard focus preservation, tray interaction, sleep behavior or display scaling. Manually verify the portable and installed executables, restart, overlay across monitors, task checking, audio continuity, and shortcut recovery before claiming Windows support.

## Part 1: personal library

Verify starting, pausing, finishing, resetting and recovering sessions; task edits and exports; accessibility and audio; no unintended network connections. Record evidence and known limitations before advancing.

## Part 2 onward

Multiplayer requires authorization, concurrency, reconnect, isolation, input limits, rate limits, backup/restore and end-to-end browser guest tests. Workspace presets need privacy tests and usability trials. Community packs require malicious content fixtures. Public release requires performance, accessibility, signing and release verification.
