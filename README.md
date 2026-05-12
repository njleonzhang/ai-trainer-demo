# TAA 教学助手 — C 语言实训智能助教

TAA（Teacher Assistant Agent）是一款基于 DeepSeek 大模型的 C 语言实训 AI 智能教育体，面向职业本科及高职院校 C 语言程序设计实训课程。系统以苏格拉底式引导为核心理念，在编码过程中主动感知、实时提示、自由答疑，并在任务完成后生成个性化学习报告。

## 功能概览

| 功能 | 说明 |
|---|---|
| 实时编码提示 | 编辑器内容变化后自动触发，返回分类引导提示（语法/逻辑/风格/鼓励），不直接给答案 |
| 自由对话答疑 | 学生可在对话面板随时提问，TAA 携带代码上下文和对话历史进行引导性回复 |
| 学习报告生成 | 任务完成后生成结构化报告，含知识点评估、亮点、薄弱环节和改进建议，支持导出 PDF |
| 任务面板 | 6 个梯度难度 C 语言实训任务，学习进度可视化，状态本地持久化 |

## 技术栈

- **大模型**：[DeepSeek Chat API](https://platform.deepseek.com)（国产大模型）
- **代码编辑器**：[CodeMirror 6](https://codemirror.net/)（ESM CDN 引入）
- **前端**：HTML5 + CSS3 + ES6 Modules（零构建依赖）
- **运行环境**：任意 HTTP Server（Python / Node.js / Nginx）

## 目录结构

```
source/
├── login.html                 # 登录页
├── index.html                 # 首页 — 任务面板 + 学习统计
├── code.html                  # 编码页 — 三栏布局
├── css/
│   └── style.css              # 全局样式（深色主题）
├── js/
│   ├── app.js                 # 编码页入口
│   ├── task-list.js           # 首页入口
│   ├── editor.js              # CodeMirror 6 封装
│   ├── taa-agent.js           # DeepSeek API 调用 + Prompt 管理
│   ├── conversation-panel.js  # 统一对话面板（提示 + 聊天）
│   ├── report.js              # 学习报告生成 + PDF 导出
│   ├── demo-data.js           # 预置测试数据（可移除）
│   ├── config.js              # 系统配置 + API Key（不提交仓库）
│   └── config.example.js      # 配置模板（可提交）
└── tasks/
    ├── task1.js               # 学生成绩管理系统 ⭐
    ├── task2.js               # 单链表操作 ⭐⭐
    ├── task3.js               # 文件读写与词频统计 ⭐⭐
    ├── task4.js               # 简易计算器 ⭐
    ├── task5.js               # 学生信息数据库 ⭐⭐⭐
    └── task6.js               # 迷宫求解 (BFS/DFS) ⭐⭐⭐
```

## 快速开始

### 1. 环境要求

- Chrome 90+ 或 Edge 90+ 浏览器
- Python 3.x（或 Node.js、任意 HTTP Server）
- [DeepSeek API Key](https://platform.deepseek.com)（可选，系统内置演示数据）

### 2. 启动服务

```bash
cd source
python -m http.server 8080
```

浏览器打开 `http://localhost:8080/login.html`。

### 3. 配置（可选）

如需接入 DeepSeek 真实 API：

```bash
cp js/config.example.js js/config.js
```

编辑 `js/config.js`，填入 API Key：

```javascript
const CONFIG = {
  DEMO_MODE: false,                       // 关闭演示模式
  DEEPSEEK_API_KEY: 'sk-your-key-here',   // 填入你的 Key
  DEEPSEEK_MODEL: 'deepseek-chat',
  // ...
};
```

`config.js` 已加入 `.gitignore`，不会被提交到代码仓库。

### 4. 测试账号

| 用户名 | 密码 |
|---|---|
| 张三 | 123456 |
| admin | admin123 |
| 测试 | test |

## 使用流程

1. **登录** → 输入用户名密码进入任务面板
2. **选题** → 点击任一实训任务卡片，进入编码页
3. **编码** → 在编辑器中编写 C 代码，TAA 自动推送引导提示
4. **提问** → 在右侧对话框输入问题，TAA 结合代码上下文回复
5. **完成** → 点击"完成任务"，生成学习报告，可导出 PDF 或复制文本

## 添加新任务

在 `tasks/` 目录下新建文件，按以下格式定义即可：

```javascript
const TASK = {
  id: 'task7',
  title: '任务标题',
  difficulty: 2,              // 1-3，对应 ⭐ 数量
  description: '任务描述',
  requirements: ['要求1', '要求2'],
  knowledgePoints: ['知识点1', '知识点2'],
  starterCode: '#include <stdio.h>\n\nint main() {\n    // TODO\n    return 0;\n}'
};
export default TASK;
```

然后在 `js/task-list.js` 的 `ALL_TASKS` 数组中注册即可。

## 移除测试数据

`js/demo-data.js` 为独立的预置测试数据模块，用于开发调试和课堂演示。实际教学使用中可直接删除此文件，并在 `config.js` 中设置 `DEMO_MODE: false`，核心教学功能不受影响。

## 浏览器兼容

| Chrome | Edge | Firefox | Safari |
|---|---|---|---|
| 90+ ✅ | 90+ ✅ | 不支持 ❌ | 不支持 ❌ |

## 许可

MIT License

---

> 本项目依托江苏省高等教育教学改革研究课题《基于 AI 多智能体的职业本科 C 语言实训课人机协同教学模式研究》，参加"创 AI"案例征集比赛（智能教育体赛道）。
