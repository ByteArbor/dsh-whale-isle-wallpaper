<p align="center">
  <a href="https://github.com/ByteArbor/dsh-whale-isle-wallpaper">
    <img src="docs/media/banner.jpg" alt="鲸屿壁纸 · Whale Isle Wallpaper" width="100%">
  </a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/dsh-whale-isle-wallpaper"><img src="https://img.shields.io/badge/npm-dsh--whale--isle--wallpaper-cb3837?style=for-the-badge&logo=npm&logoColor=white" alt="npm"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-7dd3fc?style=for-the-badge" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/DeepSeek%20Harness-0.3.0--rc.4-8b96ff?style=for-the-badge" alt="DeepSeek Harness 0.3.0-rc.4">
  <img src="https://img.shields.io/badge/tests-19%20passed-34d399?style=for-the-badge" alt="tests: 19 passed">
</p>

<p align="center">
  <strong>为每一次对话，换一片喜欢的风景。</strong><br>
  鲸屿壁纸是 DeepSeek Harness 的壁纸与界面美学工作台：收集、切换动态壁纸，同步 Wallpaper Engine，重塑毛玻璃界面，也能把喜欢的光影做成自己的作品。
</p>

---

## 🎬 预览视频

<p align="center">
  <a href="docs/media/preview.mp4">
    <img src="docs/media/preview.gif" alt="鲸屿壁纸功能预览视频" width="100%">
  </a>
</p>

<p align="center">
  <sub>动态壁纸切换 · 玻璃界面 · 铺满窗口　—　<a href="docs/media/preview.mp4">▶ 观看完整 MP4（约 16 秒）</a></sub>
</p>

## 🧭 操作视频

<p align="center">
  <a href="docs/media/operation.mp4">
    <img src="docs/media/operation.gif" alt="鲸屿壁纸操作视频" width="100%">
  </a>
</p>

<p align="center">
  <sub>从壁纸库、显示设置、界面样式到创作工作台　—　<a href="docs/media/operation.mp4">▶ 观看完整 MP4（约 17 秒）</a></sub>
</p>

## ✨ 三处主界面

<table>
  <tr>
    <td width="33%" valign="top"><img src="docs/media/gallery.jpg" alt="壁纸库"><br><b>🖼️ 壁纸库</b><br><sub>搜索、收藏、切换与实时预览；11 张内置壁纸 + 本地导入。</sub></td>
    <td width="33%" valign="top"><img src="docs/media/theme.jpg" alt="界面样式"><br><b>🪟 界面样式</b><br><sub>玻璃预设、渐变、字体与粒子，逐项调到刚刚好。</sub></td>
    <td width="33%" valign="top"><img src="docs/media/studio.jpg" alt="创作工作台"><br><b>🎨 创作工作台</b><br><sub>用图层、光晕、渐变与文字，做一张自己的壁纸。</sub></td>
  </tr>
</table>

## 🌊 功能亮点

| 能力 | 说明 |
| --- | --- |
| **动态与本地壁纸** | 11 张内置壁纸（1 张静态插画 + 10 个动态视频），支持 JPG / PNG / WebP / GIF / AVIF / MP4 / WebM。导入、拖拽、收录文件夹都在壁纸库内完成。 |
| **真正可调的显示** | 「仅聊天区 / 铺满窗口」两档范围、可见度、模糊、自动轮播与弹窗背景视频。每张壁纸还可以单独调整铺满、完整显示、拉伸、缩放、焦点位置和留白颜色。 |
| **Wallpaper Engine 同步** | 读取本机 Steam 中已安装的 Wallpaper Engine 项目，支持搜索、批量导入与去重；采用原位置链接，不复制大型视频文件。 |
| **界面样式** | 对话输入框、顶部操作栏、左侧边栏、用户气泡、助手回复、按钮、菜单、弹窗等组件均可设置玻璃材质、渐变、透明度、毛玻璃、圆角、阴影、描边和字体。支持点选页面组件，并用当前页面实景预览。 |
| **壁纸工作台** | 文字、图片、光晕、星形、圆形、方块、三角形、菱形等图层，渐变填充、混合模式、描边与发光；支持拖动、缩放、旋转、对齐、撤销/重做、导出 PNG，作品可保存后继续编辑。 |
| **本地优先** | 导入文件副本与缩略图保存在当前 DSH WebView 的 IndexedDB，设置保存在 localStorage；插件不上传你的壁纸或聊天内容。 |

## 🚀 快速开始

### 插件市场（推荐）

在 DeepSeek Harness 中打开 **插件 → 插件市场**，搜索「鲸屿壁纸」并安装。

### npm

```powershell
dsh plugin --profile desktop add dsh-whale-isle-wallpaper
```

安装后点击侧边栏的「鲸屿壁纸」入口；侧边栏收起时也会保留图标。入口不可见时按 `Alt + Shift + W`。

<details>
<summary>离线文件夹安装</summary>

1. 完全退出 DeepSeek Harness，包含托盘进程。
2. 解压 `dsh-whale-isle-wallpaper-2.0.0.zip`，保留整个 `WhaleGallery` 文件夹和原路径。
3. 双击 `install.cmd`，然后重新启动 DeepSeek Harness。
4. 点击侧边栏的「鲸屿壁纸」。

安装脚本默认查找 `D:\Application\deepseek-harness\resources\runtime\cli\bin\dsh.cmd`，也会尝试常见的用户安装目录和 PATH。手动安装可以运行：

```powershell
dsh plugin --profile desktop add ./dsh-whale-gallery
```

升级时保持 `WhaleGallery` 文件夹路径不变，退出 DSH 后用新版文件夹覆盖旧版，再重新启动。

</details>

> 如果之前安装过旧包名 `dsh-whale-gallery`，请先用 `dsh plugin --profile desktop remove dsh-whale-gallery` 移除，再安装新包名。

## 🖱️ 快捷键

| 按键 | 作用 |
| --- | --- |
| `Alt + Shift + W` | 打开 / 收起鲸屿壁纸 |
| `Ctrl / ⌘ + Z` | 工作台撤销 |
| `Ctrl / ⌘ + Shift + Z` | 工作台重做 |
| 方向键 | 微调选中图层位置 |
| `Shift + 方向键` | 大步移动选中图层 |
| `Alt + 拖动` | 临时关闭 5% 网格吸附 |
| 空格 + 拖动 | 平移工作台画布 |
| `Delete` / `Backspace` | 删除选中图层 |

## 📦 兼容与数据

- 适用于 **DeepSeek Harness 0.3.0-rc.4**。
- **npm 包不包含大体积预设视频**：10 个动态预设会从本仓库 GitHub Release 的 [`media-v1`](https://github.com/ByteArbor/dsh-whale-isle-wallpaper/releases/tag/media-v1) 按需流式加载，首次播放需要联网；离线压缩包内置全部视频。
- 视频能否播放取决于当前客户端的媒体解码能力。
- Wallpaper Engine 的 Scene / Web 项目优先使用可读取的内嵌 MP4，没有可用视频时使用项目封面。插件不会运行完整的 Wallpaper Engine 渲染器，也不会复制 Steam 项目。
- 清除 DSH 的站点数据可能同时清除导入的壁纸副本，重要文件请保留原稿。

## 🛠️ 开发与测试

需要 Node.js 22.14+、npm 和本机 Chrome：

```powershell
npm ci
npm run check
npm run build
npm test
```

测试覆盖壁纸预设与本地媒体、弹窗视频暂停/恢复、全窗背景与标题栏、拖拽导入、显示设置、样式预设与实景点选、Wallpaper Engine 同步、创作工作台保存/导出，以及插件重复实例的清理逻辑。

## 🚢 发布与更新

- 首次发布前，需要把 10 个预设视频上传到 GitHub Release `media-v1`（资源文件名保持 `anime-girl.mp4`、`kitten.mp4` 等原名）：设置带 `Contents: Read and write` 权限的 `GITHUB_TOKEN` 后运行 `node scripts/release-media.mjs`。
- 发布 npm 版本：递增 `package.json` 的 `version`，运行 `npm run check && npm run build && npm test`，然后 `npm publish`。`publishConfig.registry` 已指向 npm 官方源，包体只包含代码、图标与缩略图，不包含大体积预设视频。
- 上架后的版本更新由插件市场的 **插件市场 → 已安装 → 更新检查 → 后台更新提醒** 提示；选择周期不会自动开启检查，开启后停留在聊天页也能发现新版本。

## 📄 许可

[MIT](LICENSE) © 豆汁 · [ByteArbor](https://github.com/ByteArbor)

<p align="center"><sub>把喜欢的风景，留在每一次对话里。</sub></p>
