# Product specification

**LARP the library with your friends and coworkers** — Your space to focus. Our place to work together.

Build a beautiful, camera-free, offline-capable, privacy-first open-source desktop focus and self-hosted coworking application. Windows first; browser guests on hosted servers; macOS/Linux only after target verification. No mandatory cloud, registration, telemetry, paid APIs, external DB, surveillance, or AI. Personal data stays local by default. Support individuals, friends, study groups, classrooms and teams via workspace presets, not separate products. No student or employee rankings by default; no activity tracking, cameras, keystrokes or screen capture. Timer duration is not proof of productivity. 

## Experience
Daily loop: arrive, choose desk, set intention, focus, break, reflect, return. Immediate offline personal mode; host/join via invitations; recent servers. Full illustrated library, compact always-on-top Desk Strip, accessible minimal workspace; all share state without duplicating timers, connections or audio. Desk Strip includes current task, timer, presence, start/pause, task check, mute, expanded tasks and optional gentle notifications; adjustable opacity, ghost click-through, emergency hide, multi-monitor/DPI, safe restoration and focus preservation. Tray, configurable shortcuts, no background startup without consent. Original warm architectural illustration, wood/brass/paper, local fonts, light/dark/professional themes, reduced motion, keyboard and screen-reader alternatives. Intentional loading/error/empty/disconnect states.

## Personal productivity
Timestamp/monotonic-aware focus/stopwatch/custom countdown/break cycles and presets, pause/reset/finish, persisted idempotent completions, no sleep or uncertain time credit, clear recovery. Checkout slip with three priorities, private tasks with edits/deadlines/tags/subtasks/search/recurrence/archive, private Markdown notebook, daily/weekly history and heatmap, project breakdown, optional nonpunitive goals/streaks. Local data export/delete and backup/restore. Audio engine offline with independent rain, brown/pink noise, fireplace, wind, page turns, library/cafe ambience, optional original chords; smooth fades, presets, one master controller, no duplicate audio.

## Multiplayer
One backend for embedded utility-process host and dedicated headless Docker. Server/workspace/room/table/seat hierarchy, isolation, authoritative seats and group sessions, explicit voluntary statuses including invisible/DND, leases, reconnect snapshots, versioned protocol, validated commands/acks/revisions/idempotency, bounded replay, personal timers continue offline. Invite-only by default; secure owner setup, strong credentials, high-entropy revocable expiring invites, session expiry and revocation, rate limits, auth on every event. LAN QR/IP and browser URL, firewall guidance, no silent firewall changes. HTTPS reverse proxy/VPN, optional temporary Cloudflare tunnel only after explicit consent and secure setup, no automatic public exposure. Host shutdown warning. Docker persistence, health, backup/restore, TLS docs and graceful shutdown. No mandatory external service.

## Social and atmosphere
Voluntary focus pacts and scheduled sessions, quiet reading-room chat and break-room chat, opt-in folded notes/mugs/cheers, rate limits, mute/block/report/moderation/deletion/retention, no focus stealing. Classroom private messaging disabled by default. Shared corkboard for deadlines, announcements, schedules and resources; bookshelf categorized safe links; optional bounded ephemeral sketchpad. Personal session summary and PNG receipt, explicit sharing. Original Old Reading Room first, then eight interpretations: Bodleian, NYPL Rose, Trinity Long Room, Sainte-Genevieve, Stuttgart, Library of Congress, Japanese minimalist research library, Klementinum. Optional cat and clearly labeled simulated patrons; lighting, optional ambient effects, desk decorations, passport, cosmetic achievements, no manipulative rewards. Keep personal progress separate from server-verified achievements.

## Workspaces
Friends: invite-only desks, shared goals and breaks. Study groups: subjects, schedules, resources, facilitators. Classes: teacher-led optional synchronized sessions, browser access, protective defaults, private student tasks, limited participation summary, no public discovery or rankings. Teams: private self-hosted rooms, project schedules, professional view, role-scoped permissions, branding, retention/backup/export, no private task/history access for admins. Roles owner/admin/moderator/facilitator/member/guest scoped to server/workspace; no client-only authorization. Calendar exports first; optional OIDC, VS Code, Discord, CalDAV, webhooks and local API later.

## Architecture
TypeScript, React, Vite, Electron, Express and Socket.IO, runtime schemas, file-backed SQLite via validated node:sqlite runtime, separate personal/server stores. Utility process owns DB; Electron main owns windows/tray/shortcuts/validated IPC; renderers local bundled code, sandbox/context isolation, disabled Node integration, CSP, restricted navigation/permissions and no unsafe IPC or cert bypass. Remote server content untrusted. Server checks auth/authorization, origin, CSRF, input size and rate limits; secure cookies, safe credential storage and HTTPS for public remote connections. Parameterized queries, FK, transactions, WAL, versioned migrations, backup/restore, integrity and crash/disk-full/unwritable path tests. No data inside asar. Export/delete local data; document server retention, no compliance claims. No arbitrary remote URL fetch or script execution. Validate all imports.

## Extensibility
Versioned data-only library/theme/sound/decor packs (manifest, seat/table positions, floorplan, theme, anchors, preview, license and credits). Safe import/export, sanitize SVG, archive traversal and size checks; no executable content or automatic repo code execution. Curated GitHub index later. Localization-ready strings and community translations. Original or redistribution-licensed assets with notices.

## Quality and releases
Strict typing, lockfile, unit/integration/E2E and real desktop smoke. Test clocks, restarts, sessions, permissions, cross-workspace isolation, seats, replay, malicious input, failure recovery, backups, networking, audio, DPI/tray/overlay. WCAG 2.2 AA target for shared interface. Initial targets (not measured claims): cold launch under 5s on documented Windows reference, near-zero idle CPU with ambience disabled, idle RAM under 250MB, stable 8h operation, 50 concurrent tested clients. Measure honestly. Windows portable and NSIS installer, CI checksums, unsigned warning, no disabling security; signing and safe updates later. MIT, README authentic demo/screenshots, contributing/security/code of conduct/changelog/architecture/threat model/privacy/self-hosting/content pack/testing/release docs. Verified releases only. No fake features, placeholder claims, fabricated benchmarks or silent errors.

## Implementation order
0. Foundation and packaged runtime proof.
1. Polished personal library and native Desk Strip.
2. Secure multiplayer and browser guests.
3. Emotional depth and additional environments.
4. Classes, study groups and teams.
5. Content ecosystem, localization, integrations.
6. Public release hardening.
Each slice must be usable and tested; never mark a gate complete without evidence. Ask for approval only for irreversible/destructive actions, spending, credentials, public exposure or publishing.