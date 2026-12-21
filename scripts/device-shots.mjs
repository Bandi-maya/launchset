import { chromium } from 'playwright-core'
import fs from 'node:fs'

/**
 * Screenshot the device check page. Each job is one URL; the page is the real
 * renderer at the format's true pixel size, so the file is the card itself.
 *
 *   node scripts/device-shots.mjs <outDir> '<json jobs>'
 *   job: { name, query, width?, height?, mode?: 'element'|'viewport' }
 */
const out = process.argv[2] ?? 'shots/device'
const jobs = JSON.parse(process.argv[3] ?? '[]')
const base = process.env.BASE ?? 'http://localhost:4181/device-check.html'
fs.mkdirSync(out, { recursive: true })

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1 })
const errors = []
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
page.on('pageerror', (e) => errors.push(String(e)))

for (const job of jobs) {
  await page.setViewportSize({ width: job.width ?? 1400, height: job.height ?? 1000 })
  await page.goto(`${base}?${job.query}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(job.wait ?? 900)
  const selector = job.selector ?? (job.query.includes('mode=export') ? '#exported' : '#shot')
  const el = page.locator(selector).first()
  await el.waitFor({ state: 'visible', timeout: 20000 })
  await el.screenshot({ path: `${out}/${job.name}.png`, animations: 'disabled', timeout: 30000 })
  console.log(job.name, 'ok')
}

if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.slice(0, 12).join('\n'))
await browser.close()
