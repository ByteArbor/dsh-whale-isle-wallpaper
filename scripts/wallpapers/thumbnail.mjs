import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { existsSync } from 'node:fs'
import { sha256 } from './catalog.mjs'

const run = promisify(execFile)
const local = join(homedir(), '.dsh-wallpaper-engine', 'ffmpeg', 'ffmpeg.exe')
const ffmpeg = process.env.FFMPEG_PATH || (existsSync(local) ? local : 'ffmpeg')

export async function createThumbnail(path, id) {
  const filter = 'scale=480:270:force_original_aspect_ratio=increase:flags=lanczos,crop=480:270,setsar=1'
  const { stdout, stderr } = await run(
    ffmpeg,
    [
      '-nostdin',
      '-hide_banner',
      '-i',
      path,
      '-map',
      '0:v:0',
      '-vf',
      filter,
      '-frames:v',
      '1',
      '-c:v',
      'libwebp',
      '-quality',
      '82',
      '-compression_level',
      '6',
      '-an',
      '-map_metadata',
      '-1',
      '-f',
      'webp',
      'pipe:1',
    ],
    { windowsHide: true, encoding: 'buffer', timeout: 120000 },
  )
  const input = stderr.toString().split('Output #')[0]
  const match = /Video:.*?\b(\d{2,5})x(\d{2,5})\b/.exec(input)
  if (!match || stdout.toString('ascii', 8, 12) !== 'WEBP') throw new Error('Cannot read ' + id)
  const thumbnailSha256 = sha256(stdout)
  return {
    data: stdout,
    fields: {
      width: Number(match[1]),
      height: Number(match[2]),
      thumbnail: id + '-' + thumbnailSha256.slice(0, 12) + '.webp',
      thumbnailBytes: stdout.length,
      thumbnailSha256,
    },
  }
}
