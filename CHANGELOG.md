# 更新记录（CHANGELOG）

时间均为 Asia/Shanghai（UTC+8）。

## 2026-12-15 18:58 — 补齐更新规则

- 按 Kent 的要求补齐：每次更新必须有备份、必须写更新记录、必须用 git、必须更新 README。
- 改动前备份：`/workspace/github-sync-backups/chengzhangyouxi/20261215-185822/`（副本在 ddb9fd9 时的完整内容，含 .git）。
- 先执行 `git pull --ff-only`：已是最新。
- 核对源目录 `/project` 与本副本：排除 node_modules、dist、密钥、.env、png/webp 截图后没有新的内容变化，项目文件未改动。`app/public/icons/` 两个图标仍在。
- 新增本文件 `CHANGELOG.md`。
- 更新 `README.md`：由原来只有一行「# chengzhangyouxi」改为包含项目说明、当前状态（阶段 1 仍待复核，不要称为阶段 1 完成）、目录、本机打开方式、测试、更新规则和最近一次更新。
- 未部署。

## 2026-12-15 18:55 — 首次同步

- 提交 `ddb9fd9`（2026-12-15 18:55:31）：Add AI product manager growth game project files。
- 内容：把 AI 产品经理成长游戏从 `/project` 同步到本库，共 252 个文件，包括 `app/`（实现、测试、浏览器核对输出、`app/public/` 本地资源与图标）、`BRIEF.md`、`STATUS.md`、`DECISIONS.md`、`curriculum/`、`design/`、`handoffs/`、`qa/`、`reviews/` 等。未包含 `node_modules/`、`dist/` 和 png/webp 截图。
- 之前 GitHub 的初始提交 `36c1b39`（2026-12-15 18:47:15）只有一行 README「# chengzhangyouxi」。
- 这次首次同步当时没有做备份、没有写更新记录，README 也没有更新；已在上面的补齐中处理。
