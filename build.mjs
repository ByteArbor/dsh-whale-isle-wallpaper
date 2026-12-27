import { build } from 'esbuild'
import { mkdir, readFile, writeFile, readdir, rm } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { readCatalog, presetMetadata, verifyThumbnail } from './scripts/wallpapers/catalog.mjs'

const pkg = JSON.parse(await readFile('package.json', 'utf8'))
const catalog = await readCatalog()
for (const entry of catalog.wallpapers) await verifyThumbnail(entry, 'art/' + entry.id + '-sm.webp')
const presetMeta = presetMetadata(catalog)
const wallpaperFiles = new Set(Object.values(presetMeta).map((entry) => entry.file))
const refs = {}
const files = {}
await rm('lib/assets', { recursive: true, force: true })
await mkdir('lib/assets', { recursive: true })
// DSH serves plugin assets with immutable caching. Change the URL when artwork changes.
for (const name of (await readdir('art')).sort()) {
  if (!/^[a-z0-9-]+\.(?:webp|png|jpe?g|mp4|svg)$/.test(name)) continue
  if (wallpaperFiles.has(name))
    throw new Error(name + ' is a downloadable wallpaper and must not be bundled in art/')
  const data = await readFile('art/' + name)
  const hash = createHash('sha1').update(data).digest('hex').slice(0, 12)
  const filename = name.replace(/\.(webp|mp4|png|jpe?g|svg)$/, '.' + hash + '.$1')
  files[name] = filename
  refs[name] = 'plugins/' + pkg.name + '/assets/' + filename
  await writeFile('lib/assets/' + filename, data)
}
const metadata = JSON.stringify(presetMeta, null, 2) + '\n'
await writeFile('preset-meta.json', metadata)
await writeFile('lib/preset-meta.json', metadata)
await writeFile('lib/catalog.json', JSON.stringify(catalog) + '\n')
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

const background = files['background.mp4']
if (!background) throw new Error('Missing art/background.mp4')
await build({
  entryPoints: ['src/server/index.ts'],
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  define: { backgroundAsset: JSON.stringify('./assets/' + background) },
  outfile: 'lib/index.js',
  charset: 'utf8',
})
