---
name: react-effect-concise-return
description: useEffect with a concise arrow body returns the call's value; scrollIntoView now returns a Promise, React calls it as clean-up and the page goes blank
metadata:
  type: project
  applies: React frontends
---

`useEffect(() => el.scrollIntoView(...))` returns whatever the call returns. New
Chrome/Edge return a Promise from scrollIntoView; React calls it as a clean-up and the
whole page goes blank. tsc and the build pass; only running the page shows it.

**Why:** found only by running the page (a real project, 2026-10-13).
**How to apply:** grep `useEffect\(\(\) => [^{]` in frontend diffs and flag any concise
body whose call can return non-undefined (DOM APIs, promises, async functions).
