# TAA 教学助手 实现计划

> **面向 AI 代理的工作者：** 必需子技能：使用 superpowers:subagent-driven-development（推荐）或 superpowers:executing-plans 逐任务实现此计划。步骤使用复选框（`- [ ]`）语法来跟踪进度。

**目标：** 构建 TAA 教学助手 —— 一个基于 DeepSeek API 的 C 语言实训 AI 助教，三页面（登录→任务面板→编码页），三栏布局（任务|编辑器|对话面板），支持实时提示 + 自由对话 + 学习报告。

**架构：** 纯前端应用，CodeMirror 6 代码编辑器（ESM CDN），DeepSeek Chat API 直调，DEMO_MODE 开关控制 mock/真实数据切换，localStorage 持久化任务状态和登录信息，零构建依赖。

**技术栈：** HTML5 + CSS3 + ES6 Modules + CodeMirror 6 (esm.sh CDN) + DeepSeek Chat API

---

### 任务 1：项目骨架 — 三页面 HTML + 全局样式

**文件：**
- 创建：`source/login.html`
- 创建：`source/index.html`
- 创建：`source/code.html`
- 创建：`source/css/style.css`

**说明：** 三个页面共享同一份 CSS：
- `login.html` — 登录页，用户名+密码表单，预填默认账号"张三/123456"，验证失败显示错误提示
- `index.html` — 首页/任务面板，统计卡片行（已完成/进行中/待完成/进度条）+ 6 个任务卡片网格
- `code.html` — 编码页，Header（返回按钮 + 任务标题 + 用户名）+ 三栏主体（左：任务信息+完成按钮、中：编辑器容器、右：对话面板）

CSS 使用 CSS 变量定义深色主题色板，覆盖登录页（.login-card）、首页（#dashboard、.stat-card、.task-card、.progress-bar）、编码页（#app-main flex 三栏、#left-panel 18%、#center-panel flex:1、#right-panel 32%）、对话消息（.conv-message）、报告弹窗（#report-overlay）、确认弹窗（#confirm-overlay）等全部样式。

---

### 任务 2：配置文件 + 6 个任务定义

**文件：**
- 创建：`source/js/config.js`
- 创建：`source/js/config.example.js`
- 创建：`source/tasks/task1.js` ~ `task6.js`

**config.js 内容：**
- `DEMO_MODE: true/false` — 控制 mock/真实 API 切换
- `DEEPSEEK_API_KEY`、`DEEPSEEK_ENDPOINT`、`DEEPSEEK_MODEL` — API 配置
- `HINT_DEBOUNCE_MS: 3000`、`HINT_MIN_INTERVAL_MS: 10000`、`API_TIMEOUT_MS: 15000` — 频率控制
- `TAA_SYSTEM_PROMPT` — TAA 角色定义 + 三模式输出格式（提示 JSON、对话纯文本、报告 JSON）

**config.example.js：** config.js 的模板副本，API Key 填占位符，可提交到仓库。config.js 加入 .gitignore。

**6 个任务定义：** 每个任务导出 `{ id, title, difficulty(1-3), description, requirements[], knowledgePoints[], starterCode }`：

| ID | 标题 | 难度 | 知识点 |
|---|---|---|---|
| task1 | 学生成绩管理系统 | ⭐ | 结构体、数组、冒泡排序、字符串比较 |
| task2 | 单链表操作 | ⭐⭐ | 动态内存、指针操作、链表、内存释放 |
| task3 | 文件读写与词频统计 | ⭐⭐ | 文件读写、字符串处理、哈希思想 |
| task4 | 简易计算器 | ⭐ | 函数封装、switch分支、输入解析 |
| task5 | 学生信息数据库 | ⭐⭐⭐ | 结构体数组、文件持久化、CRUD |
| task6 | 迷宫求解 BFS/DFS | ⭐⭐⭐ | 二维数组、BFS/DFS、队列/栈 |

---

### 任务 3：代码编辑器模块

**文件：**
- 创建：`source/js/editor.js`

**Editor 类：**
- `constructor(containerId)` — 绑定 DOM 容器
- `async init(initialCode)` — 动态 import CodeMirror 6（EditorView, basicSetup, cpp lang, oneDark theme），创建编辑器实例，注册 updateListener 触发 onChange 回调
- `getCode()` — 返回当前编辑器文本
- `onChange(callback)` — 注册内容变更回调

CDN 依赖（esm.sh）：
- `codemirror@6.0.1` → EditorView, basicSetup
- `@codemirror/lang-cpp@6.0.2` → cpp()
- `@codemirror/theme-one-dark@6.1.2` → oneDark

---

### 任务 4：TAA Agent 模块（核心）

**文件：**
- 创建：`source/js/taa-agent.js`

**TaaAgent 类（单例导出）：**
- `conversationHistory[]` — 对话历史（最近 6 轮）
- `hintHistory[]` — 提示历史（最近 3 条）
- `_buildMessages(code, userMessage, mode)` — 按模式构建 API messages：
  - hint 模式：系统 prompt + 代码 + 最近提示历史
  - chat 模式：系统 prompt + 反 JSON 指令 + 最近对话 + 代码 + 用户消息
  - report 模式：系统 prompt + 完整代码 + 全部对话和提示历史
- `requestHint(code)` — DEMO_MODE 走 demo-data.js，否则调 API（hint 模式），解析 JSON 响应
- `sendMessage(code, userMessage)` — 同上，chat 模式，返回纯文本
- `generateReport(code)` — 同上，report 模式，解析 JSON 响应
- `_callAPI(mode, code, userMessage)` — fetch DeepSeek API，15s 超时，错误处理，JSON 解析及回落

---

### 任务 5：Demo 数据模块（可剥离）

**文件：**
- 创建：`source/js/demo-data.js`

**导出三个函数：**
- `getDemoHint(code)` — 按代码模式顺序返回预设提示（结构体→scanf→循环→排序→strcmp→主函数）
- `getDemoChatReply(message)` — 关键词匹配返回引导性回复（strcmp/排序/default）
- `getDemoReport(code)` — 返回完整的学习报告 JSON（知识点评估 + 亮点 + 薄弱 + 建议 + 总结）

提交比赛材料前：删除此文件，config.js 中设 `DEMO_MODE: false` 即可切换到真实 API。

---

### 任务 6：统一对话面板（Hint + Chat 合并）

**文件：**
- 创建：`source/js/conversation-panel.js`

**ConversationPanel 类：**
- `constructor(getCodeFn)` — 绑定 #conv-messages 容器、#conv-input 输入框、#conv-send-btn 按钮
- `triggerHint(code)` — debounce 3s + rate limit 10s，调 taaAgent.requestHint()，渲染带 .conv-hint 样式的消息卡片（语法红/逻辑黄/风格蓝/鼓励绿左边框）。字符级相似度去重（>80% 跳过）
- `_sendChat()` — 获取输入，渲染用户消息（.conv-message.user），显示 typing indicator，调 taaAgent.sendMessage()，渲染 TAA 回复（.conv-message.taa）。错误时显示 error-banner 含重试按钮
- `_formatContent(text)` — JSON 检测剥离：如果回复是 `{...}` 或 ` ```json ``` ` 包裹的 JSON，尝试提取 message/content 字段

---

### 任务 7：学习报告模块

**文件：**
- 创建：`source/js/report.js`

**Report 类：**
- `showConfirm(onConfirm)` — 弹出确认对话框（#confirm-overlay），确认/取消按钮
- `showLoading()` — 显示报告弹窗 + typing indicator
- `show(report)` — 渲染报告：知识点评估（badge：已掌握/部分掌握/需加强）、代码亮点、薄弱环节、改进建议、鼓励性总结
- `generate(code)` — 调 taaAgent.generateReport()，成功后 show()
- `_buildPlainText()` — 生成纯文本版报告，用于复制
- `_exportPDF()` — 动态注入 print CSS 样式后调 window.print()
- `_copyReport()` — navigator.clipboard.writeText() 复制纯文本报告

报告弹窗底部按钮：📄 导出 PDF | 📋 复制报告 | 关闭

---

### 任务 8：应用入口 — 首页逻辑 + 编码页逻辑

**文件：**
- 创建：`source/js/task-list.js`
- 创建：`source/js/app.js`

**task-list.js（首页入口）：**
- 定义 `ALL_TASKS[]` 数组（6 个任务的摘要：id, title, difficulty, description, points）
- 登录检查 IIFE：读取 taa_username，不存在跳转 login.html；存在则渲染用户名到 #header-user，绑定点击退出
- `loadStatus()` / `saveStatus()` — localStorage 读写任务状态
- `renderStats(status)` — 更新 4 个统计卡片（已完成数、进行中数、待完成数、进度百分比+进度条宽度）
- `renderCards(status)` — 渲染任务卡片网格，每个卡片含状态徽章、难度星级、知识点标签、操作按钮（开始练习/继续/查看、重新练习）
- 卡片点击跳转 code.html?task=taskId
- "重新练习"按钮重置状态为 doing

**app.js（编码页入口）：**
- 登录检查：同 task-list.js
- 从 URL params 读取 task（默认 task1），动态 `import(../tasks/${taskId}.js)` 加载任务定义
- `_markStatus(taskId, 'doing')` — 标记任务为进行中
- 初始化 Editor → ConversationPanel → 绑定 editor.onChange → triggerHint
- `_renderTaskInfo()` — 渲染左侧任务描述、要求列表、知识点标签
- "完成任务"按钮 → Report.showConfirm → Report.generate → markStatus done

---

### 任务 9：最终整理 & 验证

**文件：**
- 创建：`.gitignore`

**.gitignore 内容：**
```
js/config.js
node_modules/
.superpowers/
```

**验证清单：**
- [x] 启动 `python -m http.server 8080`，打开 http://localhost:8080/login.html
- [x] 登录页：默认账号张三/123456 可登录，错误密码显示提示
- [x] 首页：4 个统计卡片数值正确，6 个任务卡片渲染，点击跳转编码页
- [x] 编码页：三栏布局比例正确，CodeMirror 编辑器 C 语言高亮
- [x] 输入代码后右侧对话面板自动出现提示（Demo 模式）
- [x] 对话输入框发送消息，收到 TAA 回复
- [x] 回复不显示 JSON 原始格式
- [x] 点击"完成任务"弹出确认框，确认后展示学习报告
- [x] 报告支持导出 PDF（浏览器打印）和复制到剪贴板
- [x] 右上角显示用户名，点击退出回到登录页
- [x] 关闭 DEMO_MODE，删除 demo-data.js，填入真实 API Key 后可正常工作
- [x] 所有文件集中在 source/ 目录，可打包为 ZIP 提交

---

### 完成检查清单

- [x] 登录页：用户名+密码验证，默认账号可用
- [x] 首页：统计卡片 + 6 个任务卡片 + 状态管理
- [x] 编码页：三栏布局 + 深色主题
- [x] CodeMirror 编辑器支持 C 语言语法高亮
- [x] 输入代码后对话面板出现提示（Demo 模式）
- [x] 对话可发送消息并收到回复（Demo 模式）
- [x] 学习报告弹窗 + PDF 导出 + 剪贴板复制
- [x] 右上角用户名显示 + 点击退出
- [x] 关闭 DEMO_MODE，删除 demo-data.js，填入 API Key 后可正常工作
- [x] 所有文件就绪，可打包为 ZIP 提交
