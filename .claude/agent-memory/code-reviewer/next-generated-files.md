---
name: next-generated-files
description: Who writes next-env.d.ts and tsconfig.tsbuildinfo in Next 16 (docs keep misattributing); don't run a build while port 3000 serves `next start`
metadata:
  type: project
---

Facts checked 2026-12-13 against node_modules/next (16.x) source:

- `next-env.d.ts` is written by Next only (`lib/typescript/writeAppTypeDeclarations.js`),
  from both `next dev` (distDir `.next/dev` -> imports `./.next/dev/types/...`) and
  `next build` (`./.next/types/...`). They flip it back and forth. `tsc` never writes it.
  It skips the write when content is equal, so its mtime does not track the last build.
- `next build`'s in-process type check writes its incremental info to
  `.next/cache/.tsbuildinfo` (`lib/typescript/runTypeCheck.js`, `tsBuildInfoFile:
  join(cacheDir, '.tsbuildinfo')`), NOT the repo-root `tsconfig.tsbuildinfo`. Only `tsc`
  (tsconfig `incremental: true`) writes the root file. Unless next.config sets
  `experimental.useTypeScriptCli`.
- CLAUDE.md "Gotchas" said "`npm run build` and `tsc` create `tsconfig.tsbuildinfo`"
  (both the old and the 2026-12-13 edited text).

**Why:** doc claims about generated files get reviewed often in the collab setup; the
wrong attribution survived one edit already.
**How to apply:** when CLAUDE.md or a review mentions these files, check against the
above. To prove "build doesn't touch X" without running a build, compare X's mtime with
a known later build run (e.g. check.py output that only exists after an edit). Before
running `npm run build` yourself, check what owns port 3000: another session may run
`next start`, which serves from `.next` and would be disrupted.
Related: [[collab-setup-review]]
