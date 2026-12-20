/** Dump the current DESCRIPTORS to JSON, so the generator can be proven against them. */
import { createServer } from 'vite'
import { writeFileSync } from 'node:fs'
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const mod = await server.ssrLoadModule('/src/data/descriptors.ts')
writeFileSync('/tmp/descriptors-dump.json', JSON.stringify(mod.DESCRIPTORS, null, 1))
console.log('templates dumped:', Object.keys(mod.DESCRIPTORS).length)
await server.close()
