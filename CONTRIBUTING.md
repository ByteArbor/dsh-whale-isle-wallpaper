# 贡献指南

本项目采用 [GitHub Flow](https://docs.github.com/get-started/using-github/github-flow)：`main` 保持可发布，所有改动都通过短生命周期分支和 Pull Request 合入。

## 分支约定

| 分支 | 用途 | 来源 | 合并目标 |
| --- | --- | --- | --- |
| `main` | 默认分支、稳定可发布代码；不直接推送 | — | — |
| `feat/<scope>` | 新功能 | `main` | `main`（PR） |
| `fix/<scope>` | 缺陷修复 | `main` | `main`（PR） |
| `docs/<scope>` | 文档 | `main` | `main`（PR） |
| `chore/<scope>`、`refactor/<scope>`、`test/<scope>` | 维护、重构、测试 | `main` | `main`（PR） |
| `release/<version>` | 发布准备（版本号、构建产物、`CHANGELOG.md` 中该版本条目）；`README.md` 与 `main` 保持一致；发布后合入 `main` 并打标签 | `main` | `main`（PR） |

分支名使用小写 kebab-case，例如 `fix/preset-install-retry`、`feat/steam-import`、`release/2.1.0`。分支应短生命周期，合并后删除。

## 文档分工

- `README.md`（所有分支）：当前版本的产品介绍，包括安装、功能、使用、兼容性与开发说明。版本更新内容不要改写进 `README.md`。
- `CHANGELOG.md`（`main` 与 `release/*`）：记录每个版本的新增、变更和修复。条目格式为 `## [X.Y.Z] - YYYY-MM-DD`，尚未发布时写 `待发布`。
- GitHub Release：发布时从 `CHANGELOG.md` 摘取对应版本的段落。

## 工作流

1. 同步主分支：`git switch main`，然后 `git pull --ff-only`。
2. 新建分支：`git switch -c fix/<scope>`。
3. 提交小而聚焦的改动，提交信息使用 Conventional Commits：`feat:`、`fix:`、`docs:`、`chore:`、`refactor:`、`test:`。
4. 本地验证：

   ```powershell
   npm ci
   npm run check
   npm run build
   npm test
   ```

   `npm run build` 会更新 `lib/`；涉及 `src/`、`art/` 的改动必须提交对应构建产物。
5. 推送分支并向 `main` 发起 Pull Request，按模板填写验证信息，通过检查后再合并（推荐 Squash merge）。
6. 合并后删除已合并分支。

## 发布流程

1. 从 `main` 创建 `release/X.Y.Z`（例如 `release/2.1.0`）。
2. 仅在该分支更新版本号、构建产物，并在 `CHANGELOG.md` 记录该版本条目，例如 `npm version patch --no-git-tag-version`；`README.md` 保持与 `main` 一致。
3. 完成 `npm run check`、`npm run build`、`npm test`。
4. 发布 npm 包：`npm publish --registry=https://registry.npmjs.org/`（需要 npm 账号完成双重验证）。
5. 以 PR 合入 `main`，把 `CHANGELOG.md` 中的 `待发布` 更新为发布日期，然后打版本标签：

   ```powershell
   git tag -a vX.Y.Z -m "vX.Y.Z"
   git push origin vX.Y.Z
   ```

6. 在 GitHub Releases 发布对应版本，说明从 `CHANGELOG.md` 中摘取。
7. `media-v1` 是预设视频资源标签，不是代码版本标签；代码版本统一使用 `vX.Y.Z`。

## 约束

- 不要直接向 `main` 推送或强制推送，不要改写已公开历史。
- 不提交 `.idea/`、本地日志、`.tmp/`、`*.tgz` 等个人或临时文件。
- 涉及用户可见行为变化时，在 PR 中附验证步骤或截图。
- 维护者建议在 GitHub **Settings → Branches** 为 `main` 开启 **Require a pull request before merging** 和 **Block force pushes**。
