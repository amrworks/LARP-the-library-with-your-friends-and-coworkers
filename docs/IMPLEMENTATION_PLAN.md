# Implementation sequence

Canonical product: LARP the library with your friends and coworkers.

0. Technical foundation: runtime and dependency compatibility, CI, SQLite, packaging proof.
1. Personal library: polished room, timer, checkout slips, native Desk Strip, audio, local data management.
2. Multiplayer: embedded and dedicated servers, invitation auth, seats, presence, browser guests, group timers and reconnect.
3. Personality: cat, decorations, simulated patrons, passport, silent interactions, environments.
4. Study groups/classes/teams: workspace presets, facilitator tools, roles, schedules, corkboard and bookshelf.
5. Community: safe data-only packs, localization, optional integrations.
6. Release: threat model, tests, documentation, benchmarks, accessibility, packaging and release workflow.

Track actual implementation and verification separately. Do not mark a milestone complete until its exit criteria are evidenced. Keep draft PRs and avoid public release until reviewed.

### Personal library verification, 2026-11-28

- [x] Lock npm dependencies and use npm ci in Windows CI.
- [x] Restore version 1 JSON exports or clear personal data after confirmation. Validate before replacement and pause restored running timers at their saved checkpoints.
- [x] Show the last 20 focus sessions and offer 15-, 25- and 50-minute presets.
- [x] Run 14 domain tests, native syntax checks, the production build, and Windows Electron development smoke with disposable SQLite storage. Verified that the overlay saw restored data and the notebook survived relaunch.
- [ ] Verify physical pointer click-through, focus preservation, tray interaction and monitor transitions in a Windows desktop session. Later milestones and public release remain open.

### Coworking beta

- [x] Desktop utility-process host and dedicated Node entry point using a separate SQLite board store.
- [x] Browser invitations, exclusive desks, temporary sessions, visible availability, host controls and a synchronized focus/break clock.
- [x] Shared timer in the Desk Strip, quiet opt-in coffee, classroom restrictions, notices, HTTPS resources and scheduled sessions with calendar export.
- [x] Local palette import/export and room passport with version 1 personal backup compatibility.
- [x] Automated host/guest integration, dedicated process restart, and actual sandboxed browser guest UI tests.
- [ ] Separate-device network and usability trials, extended load and accessibility testing, cross-monitor acceptance, broader community content and release review.
