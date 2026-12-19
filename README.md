# 鲸屿壁纸 2.0.0

适用于 DeepSeek Harness 0.3.0-rc.4。鲸屿壁纸提供本地壁纸管理、动态壁纸预览、Wallpaper Engine 同步、界面样式编辑和多图层创作工作台。

## 安装

推荐通过 DeepSeek Harness 的 **插件 → 插件市场** 搜索「鲸屿壁纸」安装，或直接使用 npm 包：

```powershell
dsh plugin --profile desktop add dsh-whale-isle-wallpaper
```

也可以继续使用文末的离线文件夹安装方式：

1. 完全退出 DeepSeek Harness，包含托盘进程。
2. 解压 `dsh-whale-isle-wallpaper-2.0.0.zip`，保留整个 `WhaleGallery` 文件夹和原路径。
3. 双击 `install.cmd`，然后重新启动 DeepSeek Harness。
4. 点击侧边栏的「鲸屿壁纸」。侧边栏收起时也会保留图标。入口不可见时可以按 `Alt + Shift + W`。

安装脚本默认查找 `D:\Application\deepseek-harness\resources\runtime\cli\bin\dsh.cmd`，也会尝试常见的用户安装目录和 PATH。手动安装可以运行下面的命令。

```powershell
dsh plugin --profile desktop add ./dsh-whale-gallery
```

升级时保持 `WhaleGallery` 文件夹路径不变，退出 DSH 后用新版文件夹覆盖旧版，再重新启动。壁纸库和界面设置保存在 DSH 的本地浏览器存储中。

## 壁纸库

- 内置 11 张预设壁纸：1 张静态插画与 10 个动态视频（大肥鱼 DeepSeek、二次元少女、大肥鱼蓝瞳、DeepSeek Q版、3D卡通、二次元、小猫、二次元少女2、原神 · 太刀 · 星空、剑 · 原神 · 紫色、VOCALOID · 二次元）。预设壁纸不能从壁纸库中删除，点击卡片、上一张、下一张或随机按钮可以平滑切换。
- npm 安装包不包含体积较大的动态视频文件；预设动态壁纸会从 GitHub Releases 的 `media-v1` 资源按需流式加载（首次播放需要联网），离线安装包仍内置全部视频。
- 主界面采用「壁纸库 + 当前壁纸」双栏布局：左侧按「全部 / 收藏 / 本地 / 收录 / 作品」浏览壁纸，右侧面板集中放置当前壁纸预览、切换操作和显示设置（显示壁纸、仅聊天区/铺满窗口、可见度、模糊、轮播、弹窗背景）。顶部「添加壁纸」菜单整合了导入文件、收录文件夹或壁纸引擎与 Wallpaper Engine 同步，「工具」菜单收纳界面样式和制作壁纸。
- 支持 JPG、JPEG、PNG、WebP、GIF、AVIF、MP4 和 WebM。视频壁纸会静音循环，动态卡片悬停时播放预览。
- 「调整画面」可以单独设置铺满、完整显示、拉伸、缩放、横向位置、纵向位置和留白颜色，图片和视频都生效。
- 可见度、模糊、轮播间隔、收藏和「仅聊天区 / 铺满窗口」均可保存。
- 弹窗背景使用随插件打包的 `background.mp4`。它只装饰鲸屿壁纸弹窗，不会加入壁纸库，不会替换聊天背景。弹窗内可以暂停视频并调整背景可见度。进入聊天预览、关闭弹窗或切换到后台时会暂停。
- 弹窗和工作台使用上传的鲸屿图片作为品牌标识。侧边栏入口也使用同一图标。

## Wallpaper Engine 同步

在「添加壁纸」菜单中点击「Wallpaper Engine 同步」后，插件会读取本机 Steam 的 Wallpaper Engine 项目清单。可以搜索、批量勾选和导入，重复项目会禁用勾选框。视频项目会在同步列表悬停时播放动态预览，GIF 会保留动态封面。

「自动匹配 · 同名预设或项目配色」会优先匹配已启用的同名壁纸引擎玻璃预设，找不到时使用项目配色或封面平均色生成样式。导入后仍可在「界面样式」中逐项调整。

Steam 项目采用原位置链接，不复制大型视频文件。请保留原始项目文件。Windows 默认 Steam 目录和库目录会自动扫描，其他来源可用「添加壁纸 → 收录文件夹或壁纸引擎」选择目录。

## 界面样式与创作工作台

- 「界面样式」支持顶部操作栏、左侧边栏、对话输入框、用户气泡、助手回复、按钮、菜单、弹窗等组件设置玻璃材质、透明度、毛玻璃、圆角、阴影、描边和字体；底色可切换为双色线性渐变并调整渐变角度。顶部操作栏与左侧边栏的磨砂强度、不透明度等均可独立调整。
- 可以自定义字体、字色、字重、字号、字距、斜体和动态粒子。点选模式可以从实际界面选择组件，预览区会同步展示该组件在当前页面中的实际内容、背景与样式；当前页面没有显示该组件时则给出对应的组件示例。
- 「制作壁纸」支持渐变、底图、图片、文字、光晕、圆形和方块图层。可以拖动、复制、删除、调整顺序、撤销、重做、导出 PNG，并保存为可再次编辑的作品。

## 数据与限制

导入文件副本和缩略图保存在当前 DSH WebView 的 IndexedDB，偏好和样式保存在 localStorage。插件不上传文件。清除站点数据可能清除导入副本，因此请保留原文件。

Wallpaper Engine 的 Scene 和 Web 项目会优先使用可读取的内嵌 MP4，没有可用视频时使用项目封面。插件不会运行完整的 Wallpaper Engine 渲染器，也不会复制 Steam 项目。不同视频编码是否可播放取决于当前客户端。

## 卸载

完全退出 DSH 后运行 `uninstall.cmd`，或执行下面的命令。卸载不会主动删除本地壁纸库数据。

```powershell
dsh plugin --profile desktop remove dsh-whale-isle-wallpaper
```

如果之前安装的是旧包名，请先执行 `dsh plugin --profile desktop remove dsh-whale-gallery`，再用新包名重新安装。

## 源码检查

需要 Node.js 22.14+、npm 和本机 Chrome。

```powershell
npm ci
npm run check
npm run build
npm test
```

测试包含本地模拟页面、弹窗视频暂停与恢复、动态壁纸预览、Steam 同步筛选与去重、Wallpaper Engine 预设匹配、样式编辑和创作工作台流程。实际 Steam 内容仍取决于本机安装目录和项目文件。

## 发布与更新

- 首次发布前，需要把 10 个预设视频上传到 GitHub Release `media-v1`（资源文件名保持 `anime-girl.mp4`、`kitten.mp4` 等原名）：设置带 `Contents: Read and write` 权限的 `GITHUB_TOKEN` 后运行 `node scripts/release-media.mjs`。
- 发布 npm 版本：递增 `package.json` 的 `version`，运行 `npm run check && npm run build && npm test`，然后 `npm publish`。`publishConfig.registry` 已指向 npm 官方源，包体只包含代码、图标与缩略图，不包含大体积预设视频。
- 插件市场通过 `awesome-dsh-plugin` 的 `data/plugins/ByteArbor__dsh-whale-isle-wallpaper.yml` 收录；插件上架后，用户开启 **插件市场 → 已安装 → 更新检查 → 后台更新提醒** 即可收到新版本提示。
