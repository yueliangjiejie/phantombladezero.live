# TomeWiki — Codex Instructions

The source of truth for architecture notes and commands is [`CLAUDE.md`](./CLAUDE.md).

For every UI change, check the affected pages at mobile viewport widths before release. Record the routes and widths tested, inspect any overflow or clipped text, and fix findings before deployment.

To turn a fresh clone into a named game wiki, follow [`.agents/skills/tomtwiki-quick-start/SKILL.md`](./.agents/skills/tomtwiki-quick-start/SKILL.md). Codex loads that skill from `.agents/skills/` when the prompt matches (or invoke `$tomtwiki-quick-start`). Human-facing usage is in [`docs/SKILL.md`](./docs/SKILL.md).
