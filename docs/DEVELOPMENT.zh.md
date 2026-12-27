# 鲸屿壁纸维护指南

客户端从 [src/index.ts](../src/index.ts) 加载。它注册宿主入口、创建图库，并在卸载时释放资源。服务端从 [src/server/index.ts](../src/server/index.ts) 加载，向宿主注册 `/whale-gallery` 路由。

## 按修改内容找代码

下表中的源码路径相对 `src/`，测试文件相对 `test/`。

| 想修改的功能 | 先看这里 | 对应测试 |
| --- | --- | --- |
| 浮窗拖动、缩放、关闭 | `floating-window.ts`、`index.ts` | `theme.test.mjs` |
| 分类、搜索、详情按钮 | `gallery/catalog.ts`、`gallery/details.ts` | `discover.test.mjs`、`gallery.test.mjs` |
| 壁纸切换、轮播、播放 | `gallery.ts`、`media.ts` | `gallery.test.mjs` |
| 在线清单与预览 | `catalog/validate.ts`、`gallery/catalog-api.ts`、`server/catalog.ts`、`server/thumbnails.ts` | `catalog.test.mjs`、`catalog-ui.test.mjs` |
| 预设安装与进度 | `gallery/preset-installs.ts`、`server/presets.ts` | `preset-ui.test.mjs`、`preset-install.test.mjs` |
| 主题点选、字体、样式 | `theme/targets.ts`、`theme/font-picker.ts`、`theme/appearance.ts` | `theme.test.mjs` |
| 图层、撤销、快捷键 | `studio.ts`、`canvas.ts`、`studio/history.ts`、`studio/shortcuts.ts` | `studio.test.mjs` |
| 素材、作品、工程保存 | `studio/materials.ts`、`studio/works.ts`、`studio/projects.ts` | `studio.test.mjs` |
| Steam 扫描与同步 | `server/steam.ts`、`server/media.ts`、`collection.ts` | `server.test.mjs`、`steam-sync.test.mjs` |
| 系统代理与下载源 | `server/system.ts`、`server/sources.ts` | `proxy.test.mjs`、`preset-install.test.mjs` |

## 修改前先确认数据由谁管理

- **页面切换**　`Gallery.enter()` 创建 `Workspace`，把当前壁纸、数据库和回调传给编辑页。返回图库用 `work.back()`，保存新作品后用 `work.accept()`。只在编辑页生效的监听和异步任务应随 `work.signal` 结束。
- **主题**　`theme.ts` 管理编辑草稿。应用样式时，`Appearance.apply()` 依次查找预览草稿、当前壁纸样式、通用样式、内置主题和默认主题。保存通用样式时会清除当前壁纸的独立绑定。新增字段时同时检查 `skin.ts` 的字段校验和 `theme/state.ts` 的旧数据读取。
- **作品**　`StudioHistory` 记录当前编辑会话中的画布快照。导出 PNG 只下载图片。保存作品会通过 `library.ts` 将预览图、图层、引用的图片和字体一起写入 IndexedDB，重新打开时由 `openArt()` 恢复。
- **预设下载**　`gallery/preset-api.ts` 发送请求，`gallery/preset-state.ts` 解析响应。服务端按预设 ID 复用正在运行的任务。`server/download.ts` 将文件写到临时路径，按当前有效清单校验字节数和 SHA-256，成功后才改名。修改下载流程时同时测试直链和 npm 压缩包。

## 清单维护与发布

根目录的 `catalog.json` 是插件自带清单的唯一数据源。每条记录包含稳定 ID、中英文名、分类、发布日期、尺寸、下载量、原件和缩略图的文件名、大小与 SHA-256。构建会校验 `art/<id>-sm.webp` 并生成 `lib/catalog.json`、根目录和 `lib/` 下的 `preset-meta.json`。这些生成文件无需手改。

### 新增壁纸

仅供自己使用时，在鲸屿壁纸中选择「导入壁纸 → 导入本地文件」即可。以下流程用于更新公开图库，在项目根目录执行命令。

1. 将有权公开分发的原件放在下载目录下的「壁纸」中，按「人物」「二次元」「风景」「动物」「极简」分目录存放。文件直接放在对应分类目录中，支持 JPG、JPEG、PNG、WebP、AVIF、GIF、MP4 和 WebM。可用 `--source` 或 `WHALE_MEDIA_SOURCE_DIR` 指定根目录。安装 FFmpeg 或设置 `FFMPEG_PATH`。同一文件按内容去重，文件名相同但内容不同的会分别保留。
2. 运行 `npm run wallpapers:prepare`。检查 `.tmp/wallpapers/report.json` 和草稿 `.tmp/wallpapers/catalog.json`，审核 `.tmp/wallpapers/thumbnails/` 下的预览图、分类和中英文标题。中文文件的英文标题可能是临时名称，需要在草稿中填写。草稿里的 `publishedAt` 仅供预览。已发布的 ID 和原件不可替换，有新内容时生成新的 ID。
3. 运行 `npm run wallpapers:publish -- --dry-run`。脚本从当前远端分支合并新增内容，保留线上已有条目，校验缩略图并分页比对 `media-v1` 附件。预演只读取远端，在本地临时目录验证要提交的文件。
4. 获得公开发布授权后，执行 `npm run wallpapers:publish`。上传缺少的原件需要给当前进程提供具有仓库内容写权限的 `GITHUB_TOKEN`。分支推送使用 Git 已配置的身份。脚本上传并核对原件后，在提交清单前为新增壁纸统一写入 UTC 发布时间，再将缩略图和清单一起推送至独立的 `catalog` 分支。若分支已被别人更新，重新预演并审核。请勿提交本地素材目录、令牌或 `.tmp/`。
5. 在图库点「检查更新」，确认新壁纸预览、安装和离线播放正常。新壁纸的 NEW 标记从发布时间算起，满 24 小时自动消失。修改标题、重复发布或重新检查更新都不会重新计时。日常加图无需重新发 npm 包。下一次随插件更新离线清单时，同步已审核的 `v1/catalog.json` 及对应的缩略图到根目录和 `art/<id>-sm.webp`，再执行构建和测试。

若预演时 GitHub 连接被重置，而浏览器能通过代理访问，可在当前 PowerShell 窗口把 `$env:HTTPS_PROXY` 设为本机正在使用的 HTTP 代理地址。使用 Node.js 25 时再执行 `$env:NODE_USE_ENV_PROXY = '1'`，让发布脚本和 Git 共用代理，然后重新预演。

### 运行与恢复

- 打开图库时，客户端才会发起自动检查。服务端按 24 小时去重，手动检查绕过间隔。先取 GitHub Raw，再试 jsDelivr。缩略图的顺序相反。服务端只接受支持的结构和递增的修订号，同一修订的内容必须一致。
- 缓存位于插件数据下的 `catalog/`，按当前快照、上一份有效快照、随包清单的顺序读取。下架仅影响展示，保留旧记录以便播放已安装文件。修正线上内容时提交更高的修订号。
- `DSH_WHALE_CATALOG_BASE` 可指定逗号分隔的清单根地址，地址要包含 `v1/`。测试时用 `DSH_WHALE_CATALOG_DIR`、`DSH_WHALE_PRESET_DIR` 隔离缓存与下载目录。安装中暂停会保留临时文件，取消会清理临时文件。下载来源的成功记录保留 6 小时，失败来源降低优先级 1 分钟，重启后清空。

## 本地验证

使用 Node.js 22.14 或更新版本、npm 和 Chrome。首次安装依赖见 [贡献指南](../CONTRIBUTING.md)。在仓库根目录执行以下命令。

```powershell
npm run check
npm run build
npm test
```

`check` 分别检查客户端和服务端类型，再执行 ESLint 和格式检查。测试会读取 `lib/` 下的构建产物，改动源码后应先构建。构建会从 `art/` 重建 `lib/assets/`，请把素材改动放在源目录。

只验证某个功能时，可以在构建后单独运行对应的测试文件。

```powershell
node --test test/studio.test.mjs
node --test test/preset-ui.test.mjs test/preset-install.test.mjs
```
