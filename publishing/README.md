# awesome-dsh-plugin 投稿

上游规则（2026-12-22 复核）：https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md

一次投稿 = 在 `awesome-dsh-plugin/awesome-dsh-plugin` 新增**一个** YAML 文件：

```text
data/plugins/ByteArbor__dsh-whale-isle-wallpaper.yml
```

文件内容就是本目录下 [`ByteArbor__dsh-whale-isle-wallpaper.yml`](./ByteArbor__dsh-whale-isle-wallpaper.yml) 的内容。不要改对方的 README（由脚本生成），也不要改其他条目。

## 提交状态（2026-12-22 更新）

已提交 PR：[awesome-dsh-plugin/awesome-dsh-plugin#25357](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/25357)

| 要求 | 状态 |
| --- | --- |
| 仓库公开、有真实代码 | ✅ |
| `package.json` 声明 `dsh.bundle.patch`（`./cordis.patch.yml`） | ✅ |
| `dsh-plugin` topic | ✅（GitHub API 已确认） |
| 描述只讲功能且属实 | ✅ |
| 仓库创建满 1 天 | ✅ 创建于 2026-12-19T12:36:00Z，已满 1 天 |
| 可选：图标 | ✅ 条目已声明 `icon`（GitHub 托管的 256×256 PNG） |
| 可选：截图 | ✅ 仓库根目录新增 `screenshots.json`（3 张） |
| 可选：npm 包 | ✅ 已发布；`latest` 2.1.3，`preview` 2.1.1-preview |

注意：仓库年龄由上游 CI 自动检查；现已满 1 天。PR 已创建，后续内容变更继续更新同一分支即可。

截图用的 `screenshots.json` 已在本地仓库根目录创建；把它提交并推送到 GitHub 默认分支 `main` 后，市场才会在下次构建时读到（不影响收录本身）。

## 用网页提交（不需要装工具）

1. 打开 https://github.com/awesome-dsh-plugin/awesome-dsh-plugin ，点 **Fork** 创建自己的副本。
2. 在 fork 里进入 `data/plugins/`，点 **Add file → Create new file**。
3. 文件名填 `ByteArbor__dsh-whale-isle-wallpaper.yml`，内容粘贴本目录下同名 YAML 文件。
4. 提交到新分支（如 `add-bytearbor-whale-isle-wallpaper`），点 **Compare & pull request**。
5. 标题：`Add ByteArbor/dsh-whale-isle-wallpaper`；正文粘贴 [`PR_BODY.md`](./PR_BODY.md)（把「满 1 天」那一项按实际时间勾选）。

## 用 gh CLI 提交

```powershell
gh auth login
gh repo fork awesome-dsh-plugin/awesome-dsh-plugin --clone=true --remote=false
# 在克隆出的 awesome-dsh-plugin 仓库中：
git checkout -b add-bytearbor-whale-isle-wallpaper
Copy-Item <本仓库>\publishing\ByteArbor__dsh-whale-isle-wallpaper.yml data/plugins/
git add data/plugins/ByteArbor__dsh-whale-isle-wallpaper.yml
git commit -m "Add ByteArbor/dsh-whale-isle-wallpaper"
git push -u origin add-bytearbor-whale-isle-wallpaper
gh pr create --repo awesome-dsh-plugin/awesome-dsh-plugin --title "Add ByteArbor/dsh-whale-isle-wallpaper" --body-file <本仓库>\publishing\PR_BODY.md
```

## 提交后

- 只推这一个新文件；如果维护者打上 `held: author` 并要求修改，改同一分支后留**一条**评论说明改了什么即可。
- 合并后目录站与两个 README 会自动重建，不需要再做别的。
- 截图想换只需改自己仓库的 `screenshots.json`，下次构建自动生效，不必再来提 PR。
