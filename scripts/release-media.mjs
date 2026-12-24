// Publish downloadable wallpaper media as GitHub Release assets (tag: media-v1).
// Source media is intentionally not bundled with the plugin; point WHALE_MEDIA_SOURCE_DIR
// at a local folder containing the full-size <id>.mp4 and <id>.jpg files.
// Usage: GITHUB_TOKEN=<token with repo access> WHALE_MEDIA_SOURCE_DIR=<folder> node scripts/release-media.mjs
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'

const repo = process.env.GITHUB_REPOSITORY || 'ByteArbor/dsh-whale-isle-wallpaper'
const tag = process.env.WHALE_MEDIA_TAG || 'media-v1'
const token = process.env.GITHUB_TOKEN
if (!token) {
  console.error('Set GITHUB_TOKEN (a fine-grained token with Contents: Read and write for ' + repo + ').')
  process.exit(1)
}
const headers = {
  authorization: 'Bearer ' + token,
  accept: 'application/vnd.github+json',
  'x-github-api-version': '2022-11-28',
  'user-agent': 'dsh-whale-isle-wallpaper-release',
}
const api = 'https://api.github.com/repos/' + repo

async function github(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...headers, ...options.headers } })
  if (!response.ok) throw new Error(response.status + ' ' + url + ': ' + (await response.text()))
  return response.status === 204 ? null : await response.json()
}

let release
try {
  release = await github(api + '/releases/tags/' + tag)
} catch {
  release = await github(api + '/releases', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      tag_name: tag,
      name: '鲸屿壁纸内置壁纸资源 · media-v1',
      body: '内置静态与动态壁纸资源，供 npm 版鲸屿壁纸按需安装时下载。',
      draft: false,
      prerelease: false,
    }),
  })
  console.log('Created release ' + release.html_url)
}
const uploaded = new Set((release.assets ?? []).map((asset) => asset.name))
const sourceDir = process.env.WHALE_MEDIA_SOURCE_DIR?.trim()
if (!sourceDir) {
  console.error(
    'Set WHALE_MEDIA_SOURCE_DIR to a local folder containing the full-size wallpaper images and videos.',
  )
  process.exit(1)
}
const files = (await readdir(sourceDir)).filter(
  (name) => /\.(?:mp4|jpe?g|webp)$/i.test(name) && name !== 'background.mp4',
)
for (const name of files.sort()) {
  if (uploaded.has(name)) {
    console.log('skip ' + name + ' (already uploaded)')
    continue
  }
  const data = await readFile(join(sourceDir, name))
  console.log('upload ' + name + ' (' + (data.length / 1024 / 1024).toFixed(1) + ' MB)…')
  await github(
    'https://uploads.github.com/repos/' +
      repo +
      '/releases/' +
      release.id +
      '/assets?name=' +
      encodeURIComponent(name),
    {
      method: 'POST',
      headers: { 'content-type': 'application/octet-stream' },
      body: data,
    },
  )
}
console.log('Done: ' + release.html_url)
