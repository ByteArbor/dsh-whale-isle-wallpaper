import { setStars } from '../controls'
import { builtinTheme } from '../wallpaper-themes'
import { surface, targets, typography } from '../skin'
import { defaultTheme, isAllowedTarget, readTheme } from './state'
import type { Theme } from './state'

export class Appearance {
  private readonly style = document.createElement('style')
  private readonly stars = document.createElement('div')
  private stamp = ''

  constructor(
    private readonly wall: HTMLElement,
    signal: AbortSignal,
  ) {
    this.stars.className = 'wg-stars'
    this.style.dataset.wg = 'appearance'
    document.head.append(this.style)
    signal.addEventListener(
      'abort',
      () => {
        this.style.remove()
        this.stars.remove()
      },
      { once: true },
    )
  }

  /** The generated rules as CSS text, used to mirror them inside the live preview. */
  text(): string {
    const sheet = this.style.sheet
    if (!sheet) return ''
    return Array.from(sheet.cssRules)
      .map((rule) => rule.cssText)
      .join('\n')
  }

  apply(id: string, isEnabled: boolean, draft?: Theme): void {
    const state = draft ?? readTheme(id) ?? readTheme('all') ?? builtinTheme(id) ?? defaultTheme()
    const stamp = isEnabled ? JSON.stringify(state) : 'off'
    if (this.stamp === stamp) return
    this.stamp = stamp

    const sheet = this.style.sheet
    if (sheet) while (sheet.cssRules.length) sheet.deleteRule(0)
    if (!isEnabled) {
      this.stars.remove()
      return
    }

    const { count, color, speed, kind } = state.light
    setStars(this.stars, count, color, speed, kind)
    if (count) this.wall.append(this.stars)
    else this.stars.remove()

    if (!sheet) return
    const prefix = 'body:has(.whale-gallery-wall[data-current]) '
    const ruleAt = (selector: string): CSSStyleDeclaration => {
      const index = sheet.insertRule(selector + '{}', sheet.cssRules.length)
      const row = sheet.cssRules[index]
      if (!(row instanceof CSSStyleRule)) throw new Error('无效的组件')
      return row.style
    }
    const rule = (selector: string): CSSStyleDeclaration => ruleAt(prefix + ':is(' + selector + ')')
    const pairs = Object.entries(state.skins).sort(
      ([a], [b]) => Number(b.startsWith('全局')) - Number(a.startsWith('全局')),
    )
    for (const [key, skin] of pairs) {
      if (!isAllowedTarget(key)) continue
      if (key === '顶部操作栏') {
        surface(ruleAt(prefix + ':has(> .whale-gallery-wall[data-full][data-current])::before'), skin)
        continue
      }
      const selector = targets.get(key) ?? key.slice(1)
      const style = rule(selector)
      if (key !== '全局字体') surface(style, skin)
      typography(style, skin)
      if (skin.hasType) typography(rule(':is(' + selector + ') :where(*:not(svg,path))'), skin)
    }
  }
}
