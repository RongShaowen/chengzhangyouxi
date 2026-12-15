# AI 产品经理成长游戏（初级 → CPO）

chengzhangyouxi

## 这是什么

一款面向 AI 产品经理的学习游戏，目标是从初级产品经理逐步成长到 CPO。游戏以虚构公司「清澜科技」为背景，产品是面向律所的互联网 AI 法律助手「清澜助手」。

当前状态：阶段 1 切片可本机试玩，仍待复核（试玩测试与专家评审）。**不要称为阶段 1 完成。** 未部署公网。

切片范围（见 `app/README.md`）：
- 1-01 情境决策、诊断 D0、1-03 SQL、1-06 写作、1-12 Python、一次复习回合
- sql.js / Pyodide 均为本地包，不从公共 CDN 取
- 进度用 IndexedDB 自动保存，支持本机导出/导入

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

- 2026-12-15 18:58（Asia/Shanghai）：补齐更新规则。新增 `CHANGELOG.md`，重写本 README（项目说明、本机打开方式、最近一次更新）。项目内容本身没有变化。
