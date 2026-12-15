# 清澜科技 · AI 产品经理成长游戏（阶段 1 切片）

状态：可本机试玩。仍待试玩测试与专家评审。**不要称为阶段 1 完成。**

公司：清澜科技。产品：清澜助手。业务：面向律所的互联网 AI 法律助手。

## 本机打开（不是公网地址）

前置：已安装 Node.js 20+。

    cd /project/app
    npm install
    npm run dev

浏览器打开：http://127.0.0.1:5173/

服务只监听 127.0.0.1，不是公网部署。

生产构建预览：

    npm run build
    npm run preview

同样打开 http://127.0.0.1:5173/ 。

## 自动化测试

    cd /project/app
    npm test

测试输出写入 /project/app/test-output.txt。

## 范围

- 1-01 情境决策、诊断 D0、1-03 SQL、1-06 写作、1-12 Python、一次复习回合
- 切片解锁：1-01 → 1-03 → 1-06 → 1-12（中间未交付关不挡住、不记完成）
- sql.js / Pyodide 均为本地包，不从公共 CDN 取
- 进度 IndexedDB 自动保存，支持本机导出/导入
