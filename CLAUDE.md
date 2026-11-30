# frontend-v2

- UI work (components, pages, styles, mock-ups) follows the `qhhoj-web-style` skill (`.claude/skills/qhhoj-web-style/SKILL.md`): shadcn-vue with the shadcn look, the kit in `src/components/ui/`, and transitions.dev motion.
- Third-party agent skills (`shadcn-vue`, `transitions-dev`, `transitions-polish`) are pinned in `skills-lock.json` and git-ignored: restore them with `npx skills experimental_install -a claude-code -y`.

## Agent skills

### Issue tracker

GitHub Issues on this repo, via `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default labels: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` at the root; decisions in `docs/decisions.md`. See `docs/agents/domain.md`.
