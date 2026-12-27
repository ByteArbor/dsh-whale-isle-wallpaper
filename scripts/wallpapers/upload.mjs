import { openAsBlob } from 'node:fs'
import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { hashFile } from './scan.mjs'

const repo = 'ByteArbor/dsh-whale-isle-wallpaper'
const api = 'https://api.github.com/repos/' + repo

async function github(url, body) {
  const headers = {
    accept: 'application/vnd.github+json',
    'user-agent': 'dsh-whale-isle-wallpaper-release',
  }
  if (process.env.GITHUB_TOKEN) headers.authorization = 'Bearer ' + process.env.GITHUB_TOKEN
  if (body) headers['content-type'] = 'application/octet-stream'
  const response = await fetch(url, {
    headers,
    method: body ? 'POST' : 'GET',
    body,
    signal: AbortSignal.timeout(body ? 30 * 60000 : 30000),
  })
  if (!response.ok) throw new Error('GitHub returned HTTP ' + response.status + ' for ' + url)
  return response.json()
}

export async function listMedia(request = github) {
  const release = await request(api + '/releases/tags/media-v1')
  const assets = new Map()
  for (let page = 1; ; page++) {
    const batch = await request(api + '/releases/' + release.id + '/assets?per_page=100&page=' + page)
    for (const asset of batch) assets.set(asset.name, asset)
    if (batch.length < 100) break
  }
  return { id: release.id, assets }
}

function verifyAsset(asset, row) {
  if (
    asset.name !== row.file ||
    asset.state !== 'uploaded' ||
    asset.size !== row.bytes ||
    asset.digest !== 'sha256:' + row.sha256
  )
    throw new Error('Release asset does not match ' + row.file)
}

export async function planMedia(catalog, release, output) {
  const missing = []
  for (const row of catalog.wallpapers) {
    if (!row.release && row.type !== 'video') continue
    const asset = release.assets.get(row.file)
    if (asset) {
      verifyAsset(asset, row)
      continue
    }
    const path = join(output, 'media', row.file)
    if ((await stat(path)).size !== row.bytes || (await hashFile(path)) !== row.sha256)
      throw new Error('Local media does not match ' + row.file)
    missing.push({ path, row })
  }
  return missing
}

export async function uploadMedia(id, missing) {
  if (missing.length && !process.env.GITHUB_TOKEN) throw new Error('Set GITHUB_TOKEN to upload new media')
  for (const { path, row } of missing) {
    const url =
      'https://uploads.github.com/repos/' +
      repo +
      '/releases/' +
      id +
      '/assets?name=' +
      encodeURIComponent(row.file)
    const asset = await github(url, await openAsBlob(path))
    verifyAsset(asset, row)
    console.log('Uploaded', row.file)
  }
}
