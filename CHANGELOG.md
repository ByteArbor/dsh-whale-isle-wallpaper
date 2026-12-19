# 更新日志

`README.md` 始终介绍当前版本的产品与使用方法；每个版本的更新记录在本文件。
格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

## [2.1.0-preview.0] - 2026-12-19

首个预览版，通过 npm 的 `preview` 标签发布，用于验证动态壁纸按需安装流程。正式版 2.1.0 将在预览验证完成后发布。

### Added

- 内置动态壁纸按需安装：壁纸卡片提供「安装」按钮并显示下载进度；支持取消、失败重试与已安装状态。
- 右侧详情区显示安装状态、文件大小、安装/取消/重试与卸载；卸载当前壁纸时自动恢复默认静态壁纸。
- 宿主端把视频下载到 DSH 数据目录（默认 `~/.dsh/data/dsh-whale-isle-wallpaper/presets/`）。临时文件支持断点续传，下载完成后校验文件大小与 SHA-256 再原子替换。
- 安装后的动态壁纸由插件本地提供 Range 播放，断网可用；构建时生成 `lib/preset-meta.json` 记录各视频的校验信息。

### Changed

- 移除播放时从 GitHub Release 流式读取视频的逻辑，避免持续网络依赖与播放卡顿。
- 已选但尚未安装的动态壁纸显示「尚未安装」；安装完成后自动恢复显示。
- 下载沿用 Windows 系统代理、`HTTP(S)_PROXY`、`DSH_WHALE_MEDIA_PROXY` 与 `DSH_WHALE_MEDIA_BASE`。

### Fixed

- 修复 Windows 开启系统代理时动态壁纸视频源无法访问的问题，并避免把 curl 的代理 CONNECT 响应头误解析为最终响应。

### Tests

- 新增宿主端按需安装集成测试，覆盖下载、SHA-256 校验、失败重试、取消、本地 Range 播放和卸载。
- 新增 Chromium 界面测试，覆盖安装按钮、进度、卸载确认、已选未安装提示和安装后自动应用。

## [2.0.1] - 未发布（已并入 2.1.0）

### Fixed

- 原计划的流式加载代理修复：读取 Windows 系统代理配置并传给 curl，同时支持 `DSH_WHALE_MEDIA_PROXY` 与 `HTTP(S)_PROXY` 环境变量。
- 该版本未单独发布，代理适配已包含在 2.1.0 的按需安装下载流程中。

## [2.0.0] - 2026-12-19

### Added

- 首个公开发布版本：壁纸库、动态壁纸、Wallpaper Engine 同步、界面样式编辑器和壁纸工作台。
- 支持从本地文件、文件夹和 Steam 壁纸项目收录壁纸，设置保存在 DSH 当前环境中。
- 内置 1 张静态插画和 10 个动态壁纸预设；npm 包不包含预设视频，原通过 GitHub Release `media-v1` 按需流式加载。
