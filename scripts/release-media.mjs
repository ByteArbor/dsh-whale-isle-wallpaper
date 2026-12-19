// Publish the ten preset videos as GitHub Release assets (tag: media-v1).
// Usage: GITHUB_TOKEN=<token with repo access> node scripts/release-media.mjs
import { readFile, readdir } from 'node:fs/promises'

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
      name: '鲸屿壁纸动态壁纸资源 · media-v1',
      body: '10 个内置动态壁纸视频资源，供 npm 版鲸屿壁纸按需安装时下载。',
      draft: false,
      prerelease: false,
    }),
  })
  console.log('Created release ' + release.html_url)
}
const uploaded = new Set((release.assets ?? []).map((asset) => asset.name))
const files = (await readdir('art')).filter((name) => name.endsWith('.mp4') && name !== 'background.mp4')
for (const name of files.sort()) {
  if (uploaded.has(name)) {
    console.log('skip ' + name + ' (already uploaded)')
    continue
  }
  const data = await readFile('art/' + name)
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
