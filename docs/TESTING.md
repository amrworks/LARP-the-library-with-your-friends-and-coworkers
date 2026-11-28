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

### Windows alpha verification, 2026-11-28

[CI run 46155967037](https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/actions/runs/46155967037) passed on revision 41bd772. The Windows runner installed from the generated NSIS setup, launched each distributed edition with a separate profile, restored the saved notebook on restart, and uploaded both executables with checksums. All 14 domain tests passed. The portable edition also launched and reopened its SQLite profile on a local Windows PC. The main reading room rendered, and selecting Desk Strip created a second window.

Physical click-through, focus preservation, tray controls, audio playback, OS sleep and cross-monitor scaling still need hands-on verification. The local test machine exposed one display. npm audit reported six moderate development-tool findings associated with minimatch in the packaging dependency tree.
