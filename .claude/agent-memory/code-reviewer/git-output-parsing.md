---
name: git-output-parsing
description: Scripts that parse git output by path regex miss Chinese file names (quotepath), renames in numstat, and count the base branch's later commits when diffing against a branch instead of its merge base
metadata:
  type: project
  applies: any repo with scripts that read git output
---

Scripts that parse git output by path regex break on:
- non-ASCII (Chinese) file names: core.quotepath prints `"src/\346\227\245.py"` in
  numstat, --name-only and ls-files, so `^src/...` regexes fail. Fix with
  `-c core.quotepath=off` or `-z`.
- renames in numstat: `src/pkg/{old.py => new.py}` ends with `}`, so an
  extension-anchored regex drops the file. Use `--no-renames`.
- `git diff develop` (not the merge base) counts develop's later commits as
  reversed changes.
- a repo with no commit yet: `git diff HEAD` fails; diff against the empty tree.

**Why:** found reviewing a real project's review_level.py (2026-10-14), verified in a scratch repo.
**How to apply:** when reviewing any script that reads git output, probe a Chinese
file name and a `git mv` in a scratch repo.
