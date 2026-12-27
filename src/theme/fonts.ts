import { isRecord } from '../record'

export function fontName(value: string): string {
  const name = value.replace(/[^\p{L}\p{M}0-9 _-]/gu, '').trim()
  return name ? '"' + name + '", sans-serif' : 'sans-serif'
}

const fontLabels: Record<string, string> = {
  'Microsoft YaHei UI': '微软雅黑 UI',
  'Microsoft YaHei': '微软雅黑',
  'Microsoft YaHei Light': '微软雅黑 Light',
  'Noto Sans SC': '思源黑体',
  'Noto Serif SC': '思源宋体',
  'PingFang SC': '苹方',
  'Source Han Sans SC': '思源黑体',
  'Source Han Serif SC': '思源宋体',
  'Songti SC': '宋体-简',
  'Heiti SC': '黑体-简',
  'Hiragino Sans GB': '冬青黑体',
  SimSun: '宋体',
  NSimSun: '新宋体',
  SimHei: '黑体',
  KaiTi: '楷体',
  FangSong: '仿宋',
  DengXian: '等线',
  'Microsoft JhengHei': '微软正黑',
  'LXGW WenKai': '霞鹜文楷',
  STXingkai: '华文行楷',
  STKaiti: '华文楷体',
  STSong: '华文宋体',
  'WenQuanYi Micro Hei': '文泉驿微米黑',
  'WenQuanYi Zen Hei': '文泉驿正黑',
  'Segoe Print': 'Segoe Print',
  'Segoe Script': 'Segoe Script',
  'Brush Script MT': 'Brush Script MT',
  'Comic Sans MS': 'Comic Sans MS',
}

export function fontLabel(value: string): string {
  return fontLabels[value] ?? value
}

export const fontGroups: { name: string; fonts: string[] }[] = [
  {
    name: '中文',
    fonts: [
      'Microsoft YaHei UI',
      'Microsoft YaHei',
      'Microsoft YaHei Light',
      'Noto Sans SC',
      'Noto Serif SC',
      'PingFang SC',
      'Source Han Sans SC',
      'Source Han Serif SC',
      'Songti SC',
      'Heiti SC',
      'Hiragino Sans GB',
      'SimSun',
      'NSimSun',
      'SimHei',
      'KaiTi',
      'FangSong',
      'DengXian',
      'Microsoft JhengHei',
      'LXGW WenKai',
      'STXingkai',
      'STKaiti',
      'STSong',
      'WenQuanYi Micro Hei',
      'WenQuanYi Zen Hei',
    ],
  },
  {
    name: '西文',
    fonts: [
      'Segoe UI',
      'Segoe UI Variable',
      'Arial',
      'Arial Unicode MS',
      'Calibri',
      'Cambria',
      'Candara',
      'Corbel',
      'Georgia',
      'Times New Roman',
      'Garamond',
      'Palatino Linotype',
      'Verdana',
      'Tahoma',
      'Trebuchet MS',
      'Century Gothic',
      'Bahnschrift',
      'Impact',
    ],
  },
  {
    name: '等宽与手写',
    fonts: [
      'Consolas',
      'Cascadia Code',
      'Cascadia Mono',
      'Courier New',
      'Lucida Console',
      'JetBrains Mono',
      'Fira Code',
      'Segoe Print',
      'Segoe Script',
      'Brush Script MT',
      'Comic Sans MS',
      'Gabriola',
    ],
  },
]

export const recommendedFonts = [
  'Microsoft YaHei UI',
  'Microsoft YaHei',
  'Noto Sans SC',
  'Noto Serif SC',
  'PingFang SC',
  'Source Han Sans SC',
  'Segoe UI',
  'Georgia',
  'KaiTi',
  'Consolas',
]

const ignoredFont =
  /(?:MDL2|Fluent Icons|Webdings|Wingdings|Marlett|HoloLens|Segoe UI (?:Emoji|Symbol)|Bookshelf Symbol)/i
export function isIgnoredFont(value: string): boolean {
  return ignoredFont.test(value)
}
let systemFontsRequest: Promise<string[]> | undefined

export async function readSystemFonts(force = false): Promise<string[]> {
  if (!force && systemFontsRequest) return systemFontsRequest
  systemFontsRequest = (async () => {
    let fonts: string[] = []
    try {
      const response = await fetch(new URL('whale-gallery/fonts', document.baseURI).href, {
        credentials: 'same-origin',
        cache: 'no-store',
      })
      if (response.ok) {
        const data: unknown = await response.json()
        const list = isRecord(data) ? data.fonts : undefined
        if (Array.isArray(list)) fonts = list.filter((name): name is string => typeof name === 'string')
      }
    } catch {
      /* Older hosts may not expose the font list; curated fonts still work. */
    }
    if (!fonts.length) {
      if (window.queryLocalFonts) {
        try {
          const list = await window.queryLocalFonts()
          fonts = list.flatMap((item) => (typeof item.family === 'string' ? [item.family] : []))
        } catch {
          /* Local Font Access needs permission and may be unavailable in Electron. */
        }
      }
    }
    const seen = new Set<string>()
    const unique: string[] = []
    for (const raw of fonts) {
      const name = raw.trim().slice(0, 80)
      const key = name.toLowerCase()
      if (!name || seen.has(key)) continue
      seen.add(key)
      unique.push(name)
    }
    return unique.sort((a, b) => a.localeCompare(b, 'zh-CN'))
  })()
  return systemFontsRequest
}
