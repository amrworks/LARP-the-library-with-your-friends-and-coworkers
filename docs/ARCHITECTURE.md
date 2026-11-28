# Architecture

The initial vertical slice separates a pure focus domain module, a React/Vite renderer, native Electron window management and an Electron utility process. The desktop storage process alone owns the SQLite connection. The main process validates IPC senders and brokers a small command API. Renderers do not have Node access. The bundled page uses a restrictive CSP and external navigation is denied.

The worker commits durable state before acknowledgements. Version 1 uses a single JSON state row in SQLite to keep the initial domain small; this is not the final normalized schema. Migrations, backup/restore, corruption handling, storage-size limits and operation deduplication beyond completion IDs require further work. A restart pauses unconfirmed running time. Clock discontinuities are detected while the worker is active; actual OS sleep/clock behavior needs target-platform tests.

Browser preview uses independent localStorage. It is not a multiplayer guest client yet, and multi-tab synchronization is not implemented. Audio is owned by the main renderer and requires user activation. The first visual assets are original SVG shapes and system fonts.

Future server: isolated Express + Socket.IO service, separate server database, invite-only memberships, validated versioned commands, authoritative seats and group timers, bounded event sizes and reconnect snapshots. Desktop clients use bundled UI and never load untrusted remote pages into privileged windows. No network listener starts in personal mode.
