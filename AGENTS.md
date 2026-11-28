# Engineering instructions

Preserve the full product vision in docs/ROADMAP.md. Deliver verified vertical slices. Use the exact product name in public-facing materials. Keep personal data separate from server data. No telemetry, mandatory services, employee surveillance or public exposure by default. Validate IPC and network inputs, isolate untrusted content, keep Electron updated. Run tests and builds; document what cannot be verified. Never claim a binary was launched when only compiled. Do not publish production releases until actual target-platform testing passes. Avoid unrelated destructive changes.

Codex takeover: read docs/CODEX_HANDOFF.md and docs/PRODUCT_SPEC.md first. Continue from the existing implementation; follow milestones and record verification results. Preserve the release approval gate.
