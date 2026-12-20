<p align="center">
  <a href="https://github.com/ByteArbor/dsh-whale-isle-wallpaper">
    <img src="docs/media/banner.jpg" alt="鲸屿壁纸 · Whale Isle Wallpaper" width="100%">
  </a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/dsh-whale-isle-wallpaper"><img src="https://img.shields.io/npm/v/dsh-whale-isle-wallpaper?style=for-the-badge&logo=npm&logoColor=white&label=npm" alt="npm version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-7dd3fc?style=for-the-badge" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/DeepSeek%20Harness-0.3.0--rc.4-8b96ff?style=for-the-badge" alt="DeepSeek Harness 0.3.0-rc.4">
</p>

<p align="center">
  <strong>为每一次对话，换一片喜欢的风景。</strong><br>
  在 DeepSeek Harness 里切换动态壁纸、调整界面样式，也可以亲手制作一张新壁纸。
</p>

<p align="center">
  <a href="#安装与更新">安装与更新</a> ·
  <a href="#功能一览">功能一览</a> ·
  <a href="#操作视频">操作视频</a> ·
  <a href="#开发与测试">开发与测试</a>
</p>

---

## 安装与更新

在 DeepSeek Harness 的插件管理页面中选择添加插件，输入 npm 包名：

```text
dsh-whale-isle-wallpaper
```

安装完成后，从侧栏打开「鲸屿壁纸」。也可以按 `Alt + Shift + W` 打开窗口或将其置于前台。

更新时，在已安装的插件详情页检查新版本，并选择最新的兼容版本。更新后若 DSH 提示需要重启，重启应用即可。

## 功能一览

| 模块                    | 可以做什么                                                                                                                                                                                                            |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🖼️ **壁纸库**           | 搜索、收藏、切换与预览壁纸。内置 1 张静态插画和 10 个可按需安装的动态壁纸，也可以导入图片、GIF 或视频，或从文件夹收录。                                                                                               |
| 🎞️ **动态壁纸**         | 常用动态壁纸可安装到本机，安装后本地播放、断网可用；不需要时可卸载释放空间。支持显示范围、透明度、模糊、轮播、铺满、拉伸、缩放、焦点位置与留白颜色。                                                                  |
| 🎮 **Wallpaper Engine** | 搜索和批量收录 Steam 中已安装的项目，自动检查重复项。使用原文件位置，避免重复占用大型视频的空间。                                                                                                                     |
| 🪟 **界面样式**         | 右侧按比例预览当前 DSH 工作台。开启「界面点选」，在预览中点击组件，在左侧调整材质、渐变、透明度、毛玻璃、圆角、阴影、描边和字体。预览和工作台实时同步，外部工作台可正常操作。按 Esc 退出点选。 |
| 🎨 **壁纸工作台**       | 将图片拖到画布上，拖动图片或底图调整位置，拖动角点缩放图层。双击文字可编辑内容，支持自定义字体、导入本地字体、对齐、吸附、撤销、重做、动效预览、静态 PNG 导出和保存后继续编辑。 |
| 🔒 **本地保存**         | 导入的图片副本和缩略图保存在 DSH 当前环境中。壁纸和聊天内容不会由插件上传。                                                                                                                                           |

## 操作视频

<p align="center">
  <a href="docs/media/preview.mp4">
    <img src="docs/media/preview-poster.jpg" alt="鲸屿壁纸功能预览视频，点击播放" width="100%">
  </a>
</p>

<p align="center"><sub>功能预览 · 00:21</sub></p>

<p align="center">
  <a href="docs/media/operation.mp4">
    <img src="docs/media/operation-poster.jpg" alt="鲸屿壁纸操作视频，点击播放" width="100%">
  </a>
</p>

<p align="center"><sub>从壁纸库到创作工作台 · 00:27</sub></p>

## 界面预览

<table>
  <tr>
    <td width="33%" valign="top"><img src="docs/media/gallery.jpg" alt="壁纸库界面"><br><b>壁纸库</b><br><sub>搜索、收藏、切换壁纸，调整显示效果。</sub></td>
    <td width="33%" valign="top"><img src="docs/media/theme.jpg" alt="界面样式编辑器"><br><b>界面样式</b><br><sub>调整组件材质、字体、渐变和动态光效。</sub></td>
    <td width="33%" valign="top"><img src="docs/media/studio.jpg" alt="壁纸工作台"><br><b>壁纸工作台</b><br><sub>用图层、文字和光效制作自己的壁纸。</sub></td>
  </tr>
</table>

## 快捷键

| 按键                   | 作用               |
| ---------------------- | ------------------ |
| `Alt + Shift + W`      | 打开或聚焦鲸屿壁纸 |
| `Esc`                  | 退出界面点选       |
| `Ctrl / ⌘ + S`         | 另存并应用作品     |
| `Ctrl / ⌘ + E`         | 导出静态 PNG       |
| `Ctrl / ⌘ + Z`         | 撤销               |
| `Ctrl / ⌘ + Shift + Z` | 重做               |
| 方向键                 | 微调选中图层       |
| `Shift + 方向键`       | 大步移动图层       |
| `Alt + 拖动`           | 临时关闭网格吸附   |
| 空格 + 拖动            | 平移画布           |
| `Delete` / `Backspace` | 删除选中图层       |

## 兼容性与数据

- 适用于 **DeepSeek Harness 0.3.0-rc.4**。
- npm 包不包含体积较大的 10 个预设视频。在壁纸库的卡片或右侧详情中点击「安装」，插件会从 [GitHub Release 的 media-v1](https://github.com/ByteArbor/dsh-whale-isle-wallpaper/releases/tag/media-v1) 下载所选视频，校验后保存到本机数据目录（默认 `~/.dsh/data/dsh-whale-isle-wallpaper/presets/`）。安装后的视频完全本地播放，断网也可使用；在右侧详情中可随时卸载并释放空间。10 个视频全部安装约占用 330 MB。
- 下载时会使用 Windows 系统代理或 `HTTPS_PROXY` / `HTTP_PROXY` 环境变量；无法直连 GitHub 时，可设置 `DSH_WHALE_MEDIA_BASE` 指向镜像目录，或用 `DSH_WHALE_MEDIA_PROXY` 单独指定代理。离线压缩包内含全部预设视频，源码目录中 `art/*.mp4` 齐全时也直接视为已安装。
- 视频播放效果取决于 DSH 当前客户端支持的媒体格式。
- Wallpaper Engine 的场景和网页项目会优先读取可用的内嵌 MP4。没有可用视频时显示项目封面。插件不运行 Wallpaper Engine，也不会复制 Steam 项目文件。
- DSH WebView 的站点数据清除后，已导入的壁纸副本也可能被清除。请保留原始文件。

## 开发与测试

需要 Node.js 22.14 或更新版本、npm 和 Chrome。

```powershell
npm ci
npm run check
npm run build
npm test
```

测试覆盖预设按需安装、校验、本地播放、取消与卸载，以及本地媒体、壁纸显示和导入、界面样式、Wallpaper Engine 同步、工作台保存与导出和插件重复加载时的清理。

## 发布

首次发布前，将 10 个预设视频上传到 GitHub Release `media-v1`，并保持资源原名。配置具有 `Contents: Read and write` 权限的 `GITHUB_TOKEN` 后运行：

```powershell
node scripts/release-media.mjs
```

发布新版本前，更新 `package.json` 中的版本号，再运行检查、构建和测试：

```powershell
npm run check
npm run build
npm test
npm publish
```

## 许可

[MIT](LICENSE) © 豆汁 · [ByteArbor](https://github.com/ByteArbor)

<p align="center"><sub>把喜欢的风景，留在每一次对话里。</sub></p>
