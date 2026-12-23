import { cpSync, readdirSync } from 'node:fs'

// Only copy browser assets and pages. Do not publish Worker internals or hosted configuration.
for (const name of readdirSync('dist')) {
  if (name === 'server' || name.startsWith('.')) continue
  cpSync('dist/' + name, name, { recursive: true })
}
