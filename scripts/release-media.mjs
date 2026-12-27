import { homedir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { prepare } from './wallpapers/prepare.mjs'
import { publish } from './wallpapers/publish.mjs'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { source: { type: 'string' }, output: { type: 'string' }, 'dry-run': { type: 'boolean' } },
})
const output = values.output || '.tmp/wallpapers'
const source = values.source || process.env.WHALE_MEDIA_SOURCE_DIR || join(homedir(), 'Downloads', '壁纸')

try {
  if (positionals[0] === 'prepare') {
    console.log(await prepare(source, output))
    console.log('Review', join(output, 'catalog.json'))
  } else if (positionals[0] === 'publish') {
    await publish(output, !!values['dry-run'])
  } else {
    throw new Error('Use npm run wallpapers:prepare or npm run wallpapers:publish -- --dry-run')
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
