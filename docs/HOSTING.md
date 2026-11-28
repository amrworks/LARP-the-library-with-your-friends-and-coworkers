# Host a reading room

## On Windows

Open **Work together**, choose a room name, workspace, and private network, then **Open shared library**. Open **Enter as host** to pick your display name and desk. Copy the guest link and send it to people on the same trusted network. Guests enter in a browser. Choose **This computer only** for a local session. Guests can use the link until the host replaces it, closes the room, or twelve hours pass.

The host controls the shared clock and noticeboard. Pin a notice, HTTPS resource, or a scheduled 25-minute focus block. Anyone can save a scheduled block to their calendar. Guests can choose a desk, update availability, and opt into coffee gestures in friends, study and team rooms. Classroom rooms disable coffee gestures. Hosts can remove a guest and replace the invitation. Keep the host link private.

The floating desktop Desk Strip shows the hosted room's timer and reader count. Select **Personal** to see your own session. Personal tasks, notes and focus history stay on your device. Closing the room disconnects everyone. Reopen it with the same name and preset to recover its board. Desks, invitations, memberships and group timers reset.

## Dedicated host

With Node 24, run `npm run room`. The process prints a private host link and a separate guest link. By default it listens on 127.0.0.1:4242. For a trusted private network, set ROOM_BIND to the host's private IPv4 address. Set ROOM_NAME to name the room, ROOM_DB to choose a writable database path, and ROOM_PRESET to Friends, Study group, Classroom, or Team.

For Docker, build and run from the repository root:

    docker build -t larp-library-room .
    docker run --name library-room --rm -p 127.0.0.1:4242:4242 -v library-room-data:/data larp-library-room

The container maps the service to loopback by default. For an existing HTTPS reverse proxy, set ROOM_ORIGIN to the exact external HTTPS origin with no trailing slash and configure the proxy to preserve the original Host header. Invite fragments are exchanged for temporary bearer sessions by the browser. Anyone with the host link has host privileges. Restrict access to host terminal and container logs.

Shared boards are stored in a separate SQLite file. Stop the dedicated process before backing up the data directory. Retain its SQLite WAL files if present. Restore only while the process is stopped. Browser participants need a working connection for shared actions. Plain HTTP LAN mode assumes a trusted network.

A disconnected reader's seat is released after two minutes. Shared actions are acknowledged by the host. Personal mode works offline.
