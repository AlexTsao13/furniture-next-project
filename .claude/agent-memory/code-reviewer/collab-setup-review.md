---
name: collab-setup-review
description: What a /collab:setup (claude-kit) change missed in this repo - __pycache__ not ignored, a newly ignored file still tracked, status.md left as an empty template, reviewer prompt summarising a rule without its edge case
metadata:
  type: project
---

Review of the /collab:setup change (2026-12-12) found:
- `.claude/hooks/__pycache__/` and `.claude/scripts/__pycache__/` (.pyc from Python 3.14) were
  untracked and not ignored, so `git add .claude` would commit them.
- `.gitignore` gained `next-env.d.ts`, but the file was still tracked: ignoring does nothing until
  the author runs `git rm --cached` (Claude may not, see CLAUDE.local.md). CLAUDE.md already
  called it "git-ignored".
- `docs/status.md` was the kit's empty template, although CLAUDE.md sends "what is done / left" there.
- The code-reviewer prompt summarised shipping as ">= 15000 free, else 800" and left out the plan's
  "empty cart -> shipping 0".

The working tree also changed during the review (later plan tasks ran at the same time):
re-run `git status` before reporting, and drop findings the newer tree already fixed.

**Why:** the kit's own files look finished, so these gaps sit in what the setup touched next to them.
**How to apply:** on any setup or config review, run `git ls-files --others --exclude-standard`
for caches, `git ls-files <newly ignored>` for files that are still tracked, and compare
rule summaries in agent prompts with the plan's full rule. See [[guard-bash-probing]].
