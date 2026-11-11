# TomeWiki — Codex Instructions

The source of truth for architecture notes and commands is [`CLAUDE.md`](./CLAUDE.md).

For every UI change, check the affected pages at mobile viewport widths before release. Record the routes and widths tested, inspect any overflow or clipped text, and fix findings before deployment.

**Deploy discipline (2026-11-07 incident, see docs/PITFALLS.md):** only deploy from a branch that contains all of `main` + `origin/main` and has a clean working tree. `pnpm cf:deploy` enforces this via `scripts/preflight-deploy.mjs`; do not bypass it. If the guard blocks you, merge main / commit first. Multiple worktrees share this repo — deploying from a stale one silently reverts everyone else's live work.

To turn a fresh clone into a named game wiki, follow [`.agents/skills/tomtwiki-quick-start/SKILL.md`](./.agents/skills/tomtwiki-quick-start/SKILL.md). Codex loads that skill from `.agents/skills/` when the prompt matches (or invoke `$tomtwiki-quick-start`). Human-facing usage is in [`docs/SKILL.md`](./docs/SKILL.md).
