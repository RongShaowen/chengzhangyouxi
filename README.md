# AI 产品经理成长游戏（初级 → CPO）

chengzhangyouxi

## 这是什么

一款面向 AI 产品经理的学习游戏，目标是从初级产品经理逐步成长到 CPO。游戏以虚构公司「清澜科技」为背景，产品是面向律所的互联网 AI 法律助手「清澜助手」。

当前状态：阶段 1 切片可本机试玩，仍待复核（试玩测试与专家评审）。**不要称为阶段 1 完成。** 未部署公网。

切片范围（见 `app/README.md`）：
- 1-01 情境决策、诊断 D0、1-03 SQL、1-06 写作、1-12 Python、一次复习回合
- sql.js / Pyodide 均为本地包，不从公共 CDN 取
- 进度用 IndexedDB 自动保存，支持本机导出/导入

## 原始设定与关卡清单（Kent 给出的原文）

- [BRIEF-v1-2026-12-13.md](BRIEF-v1-2026-12-13.md)：2026-12-13 的原始项目设定
- [BRIEF.md](BRIEF.md)：2026-12-14 的修订设定（「CEO有部分新指示」那次发来的修订简报，现行版本）
- [curriculum/LEVELS.md](curriculum/LEVELS.md)：关卡清单原文（5 章、150 关和 5 场 Boss 战的逐关清单）
- [DECISIONS.md](DECISIONS.md)：记录了上述原文的保存情况，以及 Kent 2026-12-14 的后续指示（「1.批准 2.用清澜，业务不做电商，必须是互联网AI垂类应用」「你可以定一个垂类」）

2026-12-15 核对：以上三份原文与源目录 `/project` 中的文件逐字节一致。

## 目录

- `app/`：游戏实现、自动化测试、浏览器核对脚本和输出
- `BRIEF.md`、`BRIEF-v1-2026-12-13.md`：项目原始说明
- `STATUS.md`、`DECISIONS.md`：进度与决策记录
- `curriculum/`、`design/`：课程与游戏设计
- `handoffs/`、`qa/`、`reviews/`：交接、试玩测试与专家评审记录
- `CHANGELOG.md`：更新记录

## 怎么在本机打开

前置：已安装 Node.js 20+。

```bash
git clone https://github.com/RongShaowen/chengzhangyouxi.git
cd chengzhangyouxi/app
npm install
npm run dev
```

浏览器打开：http://127.0.0.1:5173/

服务只监听 127.0.0.1，不是公网部署。

生产构建预览：

```bash
npm run build
npm run preview
```

同样打开 http://127.0.0.1:5173/ 。

## 自动化测试

```bash
cd app
npm test
```

## 本库不包含

源目录中的 `node_modules/`、`dist/`（可重新生成）、密钥、`.env` 和 png/webp 截图。`app/public/icons/` 中的图标保留。

## 更新规则

每次更新都必须：先备份、在 `CHANGELOG.md` 记录更新、用 git 提交并推送、更新本 README 的「最近一次更新」。  
本库根目录的 `README.md` 和 `CHANGELOG.md` 由同步维护，不从源目录覆盖。

## 最近一次更新

- 2026-12-16 00:30（Asia/Shanghai）：补齐全切片断网复核并整理版本库。新增 `app/scripts/browser-offline-all-levels.mjs`：在线掌握 1-01→1-03→1-06→1-12 后断网刷新，1-12 交错误代码得到「返回结果不符合要求。得到：[]」，再交参考解得到「列表收齐」，证明断网下 Pyodide 仍能判题，全程零控制台报错（输出 `app/browser-offline-all-levels-output.txt`）。新增 `.gitignore` 并把 `app/dist/` 移出版本库，与「本库不包含 dist」一致。改动前备份在 `/workspace/github-sync-backups/chengzhangyouxi/backup-20261216-001812.tar.gz`。`npx vitest run` 14 个文件、292 项通过，`npm run build` 通过。状态仍是待复核。不要称为阶段 1 完成。未部署公网。

- 2026-12-16 00:25（Asia/Shanghai）：把 `app/src/engine/writing.ts` 从「一轮轮追加正则和拒绝名单」改为「结构化判定项 + 可枚举反例」契约。判定分三层：词表（`LIMITATION_SPECS`/`ESSAY_SPECS`）、7 个具名判定项（`WRITING_RULES`）、反例表 `app/tests/writing-contract.test.ts`（65 项，含 13 种分隔符的场景矩阵，并强制新增判定项先登记反例）。原有导出函数签名和返回值不变，判定行为经差分验证无变化（15,390 次定向比较 + 100,000 次随机比较，0 差异）。`npx vitest run` 14 个文件、292 项通过（原 227 项全保留），`npm run build` 通过，浏览器回归零控制台报错、断网可起页。状态仍是待复核。不要称为阶段 1 完成。未部署公网。该次未手动提交或推送。

- 2026-12-16 00:20（Asia/Shanghai）：修复两处实测缺口。`app/index.html` 补 favicon 链接，消除每次打开都有的 `favicon.ico` 404 控制台报错（E4 相关）；`app/public/sw.js` 缓存版本升到 `qinglan-stage1-v4`，安装时把 `index.html` 引用的带哈希入口脚本和样式一并缓存，离线导航回退到缓存页，修掉「首次打开后断网刷新白屏」（E3 相关）。新增浏览器核对脚本 `app/scripts/browser-offline-console.mjs` 与输出 `app/browser-offline-console-output.txt`；验证结果为零控制台报错，断网刷新可起页，断网下 1-01、1-03（含 sql.js 判题）可正常走通。`npx vitest run` 13 个文件、227 项通过，`npx vite build` 通过。Pyodide（1-12）未预缓存，需先在线跑过一次再断网。本次未做专家评审和试玩复核，状态仍是待复核。不要称为阶段 1 完成。未部署公网，未提交、未推送。

- 2026-12-15 19:42（Asia/Shanghai）：同步源目录中 followup-role 的复核记录。更新 `DECISIONS.md`、`STATUS.md`、`app/STAGE1-NOTES.md`，新增制作人复核、专家复核请求和试玩复核交接（`handoffs/stage1-producer-review-followup-role.md`、`handoffs/stage1-expert-recheck-followup-role.md`、`handoffs/stage1-playtest-recheck-followup-role.md`）、专家复核记录 `reviews/stage1-expert-recheck-followup-role.md`（第 1 至第 5 项通过），以及 `app/regression-followup-role/` 下 12 份回归日志。源码和测试本次没有变化。本次只是同步，未做复核。状态仍是待复核。不要称为阶段 1 完成。未部署公网。

- 2026-12-15 19:28（Asia/Shanghai）：同步源目录中重新生成的 5 份浏览器核对输出：`app/browser-fix-retry-variant-followup-role-output.txt`（上一版末尾为 `PASS false`，这一版中专家点名的五句和邻近写法均未判为掌握，末尾为 `PASS true`）、`app/browser-fix-retry-variant-followup-scene-output.txt`、`app/browser-fix-retry-variant-scene-span-output.txt`、`app/browser-fix-retry-variant-writing-output.txt`、`app/browser-retry-variants-output.txt`。源码和测试本次没有变化。本次只是同步，未做复核。阶段 1 仍待复核，不要称为阶段 1 完成。未部署公网。

- 2026-12-15 19:15（Asia/Shanghai）：同步源目录中针对专家打回 scene-span 第 1 项的修复。更新 `app/src/engine/writing.ts`（followup 场景要求「当事人重复追问」和「接待律师要得到或给出接上前面说明的回复」写在同一处）、`app/tests/retry-variants.test.ts` 和 `app/test-output.txt`（227 项通过），新增浏览器核对脚本 `app/scripts/browser-fix-retry-variant-followup-role.mjs` 及其输出 `app/browser-fix-retry-variant-followup-role-output.txt`（输出末尾为 `PASS false`）。本次只是同步，未做复核。阶段 1 仍待复核，不要称为阶段 1 完成。未部署公网。
