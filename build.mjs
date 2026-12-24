import { build } from 'esbuild'
import { mkdir, readFile, writeFile, readdir, rm } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const pkg = JSON.parse(await readFile('package.json', 'utf8'))
const mediaNpm = JSON.parse(await readFile('media-npm.json', 'utf8'))
const refs = {}
const files = {}
const presetMeta = {}
await rm('lib/assets', { recursive: true, force: true })
await mkdir('lib/assets', { recursive: true })
// DSH serves plugin assets with immutable caching. Change the URL when artwork changes.
for (const name of (await readdir('art')).sort()) {
  if (!/^[a-z0-9-]+\.(?:webp|png|jpe?g|mp4)$/.test(name)) continue
  const data = await readFile('art/' + name)
  const hash = createHash('sha1').update(data).digest('hex').slice(0, 12)
  const filename = name.replace(/\.(webp|mp4|png|jpe?g)$/, '.' + hash + '.$1')
  files[name] = filename
  refs[name] = 'plugins/' + pkg.name + '/assets/' + filename
  await writeFile('lib/assets/' + filename, data)
  if (/^[a-z0-9-]+\.mp4$/.test(name) && name !== 'background.mp4') {
    const id = name.slice(0, -4)
    const meta = {
      bytes: data.length,
      sha256: createHash('sha256').update(data).digest('hex'),
    }
    if (typeof mediaNpm.versions[id] === 'string')
      meta.npm = { package: mediaNpm.package, version: mediaNpm.versions[id] }
    presetMeta[id] = meta
  }
}
await writeFile('lib/preset-meta.json', JSON.stringify(presetMeta, null, 2) + '\n')
await build({
  entryPoints: ['src/index.ts'],
  bundle: true,
  platform: 'browser',
  target: 'es2022',
  format: 'iife',
  globalName: 'whaleGallery',
  loader: { '.css': 'text' },
  banner: {
    js: `window.__ModuleLoader__.load({id:${JSON.stringify(pkg.name)},factory:(require)=>{const hostReact=require("react");const assets=${JSON.stringify(refs)};const resolveAsset=path=>require.asset(assets[path]);`,
  },
  footer: { js: 'return whaleGallery;}});' },
  outfile: 'lib/client.js',
  charset: 'utf8',
})
let server = await readFile('src/steam.mjs', 'utf8')
for (const [name, filename] of Object.entries(files))
  server = server.replaceAll('./assets/' + name, './assets/' + filename)
await writeFile('lib/index.js', server)
