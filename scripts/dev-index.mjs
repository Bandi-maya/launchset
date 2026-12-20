/**
 * Pages serves the repo root as-is, so the built index.html has to live at the
 * root. That is also the file Vite's dev server reads as its entry, so dev and
 * deploy fight over one path: this restores the source entry before `vite`.
 */
import { copyFileSync } from 'node:fs'
copyFileSync('index.dev.html', 'index.html')
console.log('index.html restored from index.dev.html for dev')
