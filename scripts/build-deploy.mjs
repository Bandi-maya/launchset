/**
 * Build for GitHub Pages and put the built output where Pages serves it: the
 * repo root. The source entry is kept in index.dev.html so `npm run dev` still
 * has something to boot from.
 *
 * npm run dev rewrites index.html to the dev entry, so this script must be the
 * last thing to touch index.html before a commit; a commit made after a dev
 * session silently ships the dev entry. The DEV ENTRY GUARD below refuses that.
 */
import { execSync } from 'node:child_process'
import { cpSync, readFileSync, rmSync } from 'node:fs'
execSync('node scripts/dev-index.mjs', { stdio: 'inherit' })
execSync('npx vite build --outDir /tmp/deploy --emptyOutDir', { stdio: 'inherit', env: { ...process.env, VITE_BASE: '/launchset/' } })
rmSync('assets', { recursive: true, force: true })
cpSync('/tmp/deploy/assets', 'assets', { recursive: true })
cpSync('/tmp/deploy/index.html', 'index.html')
// DEV ENTRY GUARD: a deploy build that still points at the source entry is not a
// deploy build. Fail loudly rather than let a blank page reach the site.
const built = readFileSync('index.html', 'utf8')
if (built.includes('/src/main.tsx')) {
  console.error('deploy build FAILED: index.html still references /src/main.tsx (the dev entry)')
  process.exit(1)
}
console.log('deploy build written to the repo root (index.html + assets/)')
