## Add ByteArbor/dsh-whale-isle-wallpaper

- Repository: https://github.com/ByteArbor/dsh-whale-isle-wallpaper
- npm package: `dsh-whale-isle-wallpaper` — https://www.npmjs.com/package/dsh-whale-isle-wallpaper
- Category: `theme`
- Entry file: `data/plugins/ByteArbor__dsh-whale-isle-wallpaper.yml`

鲸屿壁纸是一款 DeepSeek Harness 外观插件：在应用内管理本地与在线官方壁纸、按需下载壁纸预设、读取 Wallpaper Engine 项目，提供可点选单个元素的界面玻璃样式编辑器、可搜索的本机字体选择，以及用图层、文字和素材制作壁纸的壁纸工作台。

### Checklist

- [x] I added **one file** at `data/plugins/ByteArbor__dsh-whale-isle-wallpaper.yml` — that single file is the whole submission.
- [x] My repo's `package.json` declares **`dsh.bundle`** (`./cordis.patch.yml`) and the `dsh.client` web entry.
- [x] My repo is at least **1 day old** (created `2026-12-19T12:36:00Z`).
- [x] `category` is `theme` — the plugin manages wallpapers and the interface's appearance.
- [x] Description states what the plugin does, no superlatives.
- [x] My repo has the `dsh-plugin` topic.

### Notes

- The entry also declares the optional `icon` (GitHub-hosted 256×256 PNG: `icon.png` on `main`).
- Screenshots are declared in the plugin repository via `screenshots.json` (壁纸库 / 界面样式 / 壁纸工作台) and were refreshed for 2.2.0, including new demo films and animated previews.
- README is available in Simplified Chinese and English, with redesigned screenshots and two short demo films.
- All 20 official wallpaper presets (6 static and 14 live) are hosted online and installed on demand into the user's local data directory; none are bundled in the npm package.
- npm: `latest` = `2.2.0` (online-only official wallpapers, refreshed Discover with CoverFlow, full English UI, sliding details), `preview` = `2.1.1-preview`; both declare `engines.dsh` `>=0.3.0-rc.4 <0.3.1-0`, and the package's `repository` points back at this repo.
- `package.json` has no runtime `dependencies`; the official DSH packages are provided by the host through `dsh.client.inject`.
