/**
 * Build for GitHub Pages and put the built output where Pages serves it: the
 * repo root. The source entry is kept in index.dev.html so `npm run dev` still
 * has something to boot from.
 */
import { execSync } from 'node:child_process'
import { cpSync, rmSync } from 'node:fs'
execSync('node scripts/dev-index.mjs', { stdio: 'inherit' })
execSync('npx vite build --outDir /tmp/deploy --emptyOutDir', { stdio: 'inherit', env: { ...process.env, VITE_BASE: '/launchset/' } })
rmSync('assets', { recursive: true, force: true })
cpSync('/tmp/deploy/assets', 'assets', { recursive: true })
cpSync('/tmp/deploy/index.html', 'index.html')
console.log('deploy build written to the repo root (index.html + assets/)')
