# Codex takeover — LARP the library with your friends and coworkers

Repository: https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers
Starting branch: build/personal-library
Existing draft PR: https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/pull/1
Last known green implementation: bcc124da5267e20a2a1e72731a44026d1e670b77
Verified CI: https://github.com/amrworks/LARP-the-library-with-your-friends-and-coworkers/actions/runs/46152921776
Do not restart from main: it does not contain the implementation yet.

Read AGENTS.md, docs/PRODUCT_SPEC.md, docs/IMPLEMENTATION_PLAN.md, docs/ROADMAP.md, docs/ARCHITECTURE.md and docs/TESTING.md. Inspect the actual current branch, PR and CI results before editing. Keep the exact product name.

## Mission
Own implementation and verification, in dependency order, with one focused, tested commit per vertical slice. Do not stop after producing a plan. Keep the existing code, preserve private data, fix regressions and report limitations. Use the prepared project environment and package manager; create and commit the lockfile after successful dependency resolution. No paid or mandatory cloud services. Never publish unverified binaries.

## First task
1. Check latest Actions results and dependency versions; run tests, syntax, build, install and desktop smoke on appropriate systems.
2. Review timer boundary races, clock/sleep recovery, persistence, error handling, keyboard access, audio and overlay behavior. Add regression tests.
3. Verify actual Windows portable and installer behavior, including tray, focus preservation, click-through and multi-monitor. Record manual tests separately from CI; do not invent results.
4. Complete personal library milestone: data backup/restore and deletion, useful settings, session presets, local history, polished interface. Prioritize daily usefulness over feature count.
5. Review release workflow and README buttons. Keep direct stable asset filenames. Publish only with owner-approved release tag after all relevant checks and manual release review. Maintain unsigned-build disclosure.
6. Then implement multiplayer, personality, classroom/team capabilities, community packs, and public-release hardening as separate milestones. Maintain a living checklist, tests and docs. Keep PR review boundaries.

Continue on the existing branch (or a follow-up branch based on it). Push reviewed work and update PR #1. Do not merge, tag, expose a service publicly, or publish a release without explicit authorization. If Windows desktop testing is unavailable, document it and keep release gated. For each stage report actual commands/results, files changed, acceptance criteria and next blocker.