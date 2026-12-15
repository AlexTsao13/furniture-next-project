---
name: duplicated-rule-drift
description: The same rule written twice (backend vs frontend type, inline script vs module) diverges on invalid input even when the happy path matches
metadata:
  type: project
  applies: any repo
---

When the same rule lives twice, compare how each copy handles bad input, not just the
happy path. A real project (2026-10-14): an inline theme script in index.html did
`getItem(KEY) || "dark"` without validation, the theme module validated and fell back
to dark, so a garbage stored value flashed light, then dark.

**Why:** copies are written to "match" but only one has the whitelist.
**How to apply:** for any paired copy, feed each a garbage value / blocked storage /
missing field and confirm the same result.
