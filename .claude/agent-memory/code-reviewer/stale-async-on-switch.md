---
name: stale-async-on-switch
description: Frontend async work started for one selected item writes into shared state after the user switched to another; ref guards miss effects that still see the old state in the switch render
metadata:
  type: project
  applies: frontends with a selector (item list, tabs) and fetches or streams
---

Async work started in one render (stream, poll, load) keeps the old selection in its
closure but writes shared state (`setMessages`) and reads refs that already point to the
new selection. Per-item database ids collide across items, so stale id-keyed data renders
under the wrong item.

Second trap: a "current item" ref guard does NOT protect effects that depend on the
selection and also read other state: in the switch render they still see the OLD item's
state while the ref holds the NEW id, so the guard passes.

**Why:** seen repeatedly in a real project's companion chat (2026-10-13/14).
**How to apply:** for any selector or long fetch, check abort on unmount/switch, guard
setState with the captured id, and every effect with the selection in deps; fixes are
`key={selected}` remount or resetting state together with the selection.
