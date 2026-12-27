import { fontName } from './theme/fonts'
export const targets = new Map([
  ['对话输入框', '[data-composer-card]'],
  ['顶部操作栏', '[data-wg-titlebar-strip]'],
  ['左侧边栏', '[data-slot="sidebar"] > div'],
  ['首页标题', '[class*="_titleGroup"] > span:first-child'],
  ['聊天背景', '[data-phase]'],
  ['用户气泡', '[data-message-bubble]'],
  ['助手回复', '[data-chat-flow-kind] [data-markdown-variant]'],
  ['侧栏按钮', '[data-slot="sidebar"] :is(button,[role=button])'],
  ['输入区按钮', '[data-composer-card] button'],
  ['编辑区', '[contenteditable=true],textarea'],
  ['代码块', 'pre'],
  ['链接', '[data-phase] a'],
  ['菜单', '[role=menu],[role=listbox]'],
  ['弹窗', '[role=dialog],dialog'],
  ['右侧面板', '[data-rightbar-col]'],
  ['底部面板', '[data-shell-bottom]'],
  ['全局按钮', 'button,[role=button]'],
  ['全局字体', '[data-slot=root]'],
])
export const glass = {
  hasSurface: true,
  hasGradient: false,
  fill: '#f5faff',
  fill2: '#c7e8ff',
  gradientAngle: 135,
  opacity: 44,
  blur: 22,
  radius: 21,
  border: 1,
  edge: '#ffffff',
  line: 51,
  shadow: 14,
  hasType: false,
  font: 'Microsoft YaHei UI',
  ink: '#17263e',
  size: 15,
  weight: 4,
  italic: false,
  spacing: 0,
}
export type Skin = typeof glass

export function isSkinField(key: string | undefined): key is keyof Skin {
  return !!key && Object.hasOwn(glass, key)
}

export function setSkinField(skin: Skin, key: keyof Skin, value: unknown): void {
  switch (key) {
    case 'hasSurface':
    case 'hasGradient':
    case 'hasType':
    case 'italic':
      if (typeof value === 'boolean') skin[key] = value
      return
    case 'font':
    case 'fill':
    case 'fill2':
    case 'ink':
    case 'edge':
      if (typeof value === 'string') skin[key] = value
      return
    default:
      if (typeof value === 'number' && Number.isFinite(value)) skin[key] = value
  }
}

export function tint(hex: string, amount: number): string {
  return (
    hex +
    Math.round((255 * amount) / 100)
      .toString(16)
      .padStart(2, '0')
  )
}
export function surface(style: CSSStyleDeclaration, s: Skin): void {
  if (!s.hasSurface) return
  if (s.hasGradient) {
    style.setProperty('background-color', 'transparent', 'important')
    style.setProperty(
      'background-image',
      'linear-gradient(' +
        String(s.gradientAngle) +
        'deg, ' +
        tint(s.fill, s.opacity) +
        ', ' +
        tint(s.fill2, s.opacity) +
        ')',
      'important',
    )
  } else {
    style.setProperty('background-color', tint(s.fill, s.opacity), 'important')
    style.setProperty('background-image', 'none', 'important')
  }
  if (s.blur > 0)
    style.setProperty('backdrop-filter', 'blur(' + String(s.blur) + 'px) saturate(1.25)', 'important')
  style.setProperty('border', String(s.border) + 'px solid ' + tint(s.edge, s.line), 'important')
  style.setProperty('border-radius', String(s.radius) + 'px', 'important')
  style.setProperty('box-shadow', '0 8px 32px ' + tint('#0e1835', s.shadow), 'important')
}
export function typography(style: CSSStyleDeclaration, s: Skin): void {
  if (!s.hasType) return
  style.setProperty('color', s.ink, 'important')
  style.setProperty('font-family', fontName(s.font), 'important')
  style.setProperty('font-size', String(s.size) + 'px', 'important')
  style.setProperty('font-style', s.italic ? 'italic' : 'normal', 'important')
  style.setProperty('font-weight', String(s.weight * 100), 'important')
  style.setProperty('letter-spacing', String(s.spacing) + 'px', 'important')
}
