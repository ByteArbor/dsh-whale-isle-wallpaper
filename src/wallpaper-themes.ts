import { glass } from './skin'
import type { Skin } from './skin'

/** A complete appearance state bundled with a built-in wallpaper. */
export interface BuiltinTheme {
  skins: Record<string, Skin>
  light: { count: number; speed: number; kind: string; color: string }
  labels: Record<string, string>
}
interface Palette {
  /** Glass for the composer; the same tint carries the sidebar and the reply cards. */
  fill: string
  fill2: string
  gradient: boolean
  opacity: number
  blur: number
  radius: number
  edge: string
  line: number
  shadow: number
  ink: string
  /** User message bubbles use a stronger accent than the ambient glass. */
  bubble: string
  bubble2: string
  bubbleGradient: boolean
  bubbleOpacity: number
  bubbleInk: string
  replyOpacity: number
  sidebarOpacity: number
  light: BuiltinTheme['light']
}
function build(p: Palette): BuiltinTheme {
  const base: Skin = {
    ...glass,
    hasSurface: true,
    hasGradient: p.gradient,
    fill: p.fill,
    fill2: p.fill2,
    gradientAngle: 135,
    opacity: p.opacity,
    blur: p.blur,
    radius: p.radius,
    shadow: p.shadow,
    border: 1,
    edge: p.edge,
    line: p.line,
    hasType: true,
    ink: p.ink,
    size: 15,
    weight: 4,
  }
  return {
    skins: {
      对话输入框: base,
      左侧边栏: {
        ...base,
        opacity: p.sidebarOpacity,
        // The DSH shell hosts its caption-window collapse button (position: fixed) inside the
        // sidebar. Any backdrop-filter on this ancestor would become its containing block and
        // pull that button out of the Windows titlebar, so the bundled theme keeps this surface
        // tinted but filter-free.
        blur: 0,
        radius: 0,
        border: 0,
        shadow: 0,
        line: 0,
        size: 14,
      },
      用户气泡: {
        ...base,
        hasGradient: p.bubbleGradient,
        fill: p.bubble,
        fill2: p.bubble2,
        opacity: p.bubbleOpacity,
        blur: 14,
        radius: 18,
        shadow: 8,
        line: 32,
        ink: p.bubbleInk,
        size: 14,
      },
      助手回复: {
        ...base,
        hasGradient: false,
        opacity: p.replyOpacity,
        blur: 16,
        radius: 18,
        shadow: 10,
        line: 26,
      },
    },
    light: p.light,
    labels: {},
  }
}
const themes: Record<string, BuiltinTheme> = {
  'bubbly-doll': build({
    fill: '#f4fbff',
    fill2: '#a9d9f2',
    gradient: true,
    opacity: 62,
    blur: 22,
    radius: 24,
    edge: '#ffffff',
    line: 68,
    shadow: 16,
    ink: '#11344d',
    bubble: '#2f88bf',
    bubble2: '#1f6e9f',
    bubbleGradient: true,
    bubbleOpacity: 78,
    bubbleInk: '#f4fbff',
    replyOpacity: 44,
    sidebarOpacity: 46,
    light: { count: 14, speed: 35, kind: '光斑', color: '#fff4d6' },
  }),
  'sakura-girl': build({
    fill: '#fff8fd',
    fill2: '#f0d9e9',
    gradient: true,
    opacity: 60,
    blur: 24,
    radius: 24,
    edge: '#ffffff',
    line: 64,
    shadow: 14,
    ink: '#2e2636',
    bubble: '#c66a95',
    bubble2: '#a34b78',
    bubbleGradient: true,
    bubbleOpacity: 74,
    bubbleInk: '#fff7fb',
    replyOpacity: 42,
    sidebarOpacity: 44,
    light: { count: 18, speed: 30, kind: '初雪', color: '#ffd9ec' },
  }),
  'city-skyline': build({
    fill: '#1c2b2e',
    fill2: '#31464b',
    gradient: true,
    opacity: 64,
    blur: 24,
    radius: 24,
    edge: '#ffd9c2',
    line: 24,
    shadow: 22,
    ink: '#f9f1ea',
    bubble: '#8a5a4f',
    bubble2: '#6a423a',
    bubbleGradient: true,
    bubbleOpacity: 82,
    bubbleInk: '#fff1e8',
    replyOpacity: 48,
    sidebarOpacity: 56,
    light: { count: 20, speed: 32, kind: '微尘', color: '#ffd6b0' },
  }),
  'jk-lilia': build({
    fill: '#101b2e',
    fill2: '#24335a',
    gradient: true,
    opacity: 62,
    blur: 22,
    radius: 22,
    edge: '#ff6cc7',
    line: 34,
    shadow: 24,
    ink: '#f4f7ff',
    bubble: '#e0469b',
    bubble2: '#8b3de0',
    bubbleGradient: true,
    bubbleOpacity: 76,
    bubbleInk: '#ffffff',
    replyOpacity: 42,
    sidebarOpacity: 54,
    light: { count: 28, speed: 55, kind: '星芒', color: '#9fe7ff' },
  }),
  'cozy-portrait': build({
    fill: '#1b1918',
    fill2: '#343030',
    gradient: true,
    opacity: 62,
    blur: 22,
    radius: 24,
    edge: '#b8cde9',
    line: 28,
    shadow: 22,
    ink: '#f6f1eb',
    bubble: '#365474',
    bubble2: '#28405e',
    bubbleGradient: true,
    bubbleOpacity: 76,
    bubbleInk: '#f4f8ff',
    replyOpacity: 44,
    sidebarOpacity: 52,
    light: { count: 14, speed: 28, kind: '微尘', color: '#d7e6ff' },
  }),
  'deepseek-chibi': build({
    fill: '#16233b',
    fill2: '#2b4366',
    gradient: true,
    opacity: 62,
    blur: 22,
    radius: 24,
    edge: '#f4c48f',
    line: 30,
    shadow: 22,
    ink: '#fff6ea',
    bubble: '#b8805a',
    bubble2: '#8e5b3b',
    bubbleGradient: true,
    bubbleOpacity: 78,
    bubbleInk: '#fff7ee',
    replyOpacity: 40,
    sidebarOpacity: 52,
    light: { count: 26, speed: 40, kind: '星芒', color: '#ffdca6' },
  }),
  'anime-street': build({
    fill: '#131b21',
    fill2: '#2d3f4b',
    gradient: true,
    opacity: 64,
    blur: 22,
    radius: 22,
    edge: '#ff7b7b',
    line: 30,
    shadow: 22,
    ink: '#f3f7fa',
    bubble: '#9c2b34',
    bubble2: '#6e1c26',
    bubbleGradient: true,
    bubbleOpacity: 80,
    bubbleInk: '#fff1f1',
    replyOpacity: 42,
    sidebarOpacity: 54,
    light: { count: 16, speed: 32, kind: '微尘', color: '#ff9a8a' },
  }),
  'light-anime': build({
    fill: '#f7fbff',
    fill2: '#c9dcec',
    gradient: true,
    opacity: 56,
    blur: 24,
    radius: 24,
    edge: '#ffffff',
    line: 60,
    shadow: 18,
    ink: '#1a2a36',
    bubble: '#6a8fa8',
    bubble2: '#4d738c',
    bubbleGradient: true,
    bubbleOpacity: 78,
    bubbleInk: '#ffffff',
    replyOpacity: 40,
    sidebarOpacity: 44,
    light: { count: 16, speed: 28, kind: '光斑', color: '#e8f4ff' },
  }),
  'anime-basket': build({
    fill: '#f8f7e9',
    fill2: '#cbd9a3',
    gradient: true,
    opacity: 60,
    blur: 22,
    radius: 24,
    edge: '#fffdf2',
    line: 66,
    shadow: 14,
    ink: '#23331a',
    bubble: '#5f823e',
    bubble2: '#45682c',
    bubbleGradient: true,
    bubbleOpacity: 80,
    bubbleInk: '#fffbea',
    replyOpacity: 44,
    sidebarOpacity: 46,
    light: { count: 18, speed: 30, kind: '光斑', color: '#fff3c4' },
  }),
}

/** The tuned default appearance for a built-in wallpaper, before any user override. */
export function builtinTheme(id: string): BuiltinTheme | undefined {
  return themes[id]
}
