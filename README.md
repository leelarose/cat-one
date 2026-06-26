# 🐱 猫咪疾病问诊系统

一个基于 AI 的智能猫咪疾病问诊系统，帮助猫主人判断是否需要就医，并生成结构化病历。

## 功能特性

- **智能问诊**：通过多轮对话逐步了解猫咪症状
- **严重程度判断**：三级分级（轻微/中等/紧急）
- **病历管理**：生成结构化病历，支持查看和下载
- **猫咪档案**：记录猫咪基本信息，便于健康管理

## 技术栈

- **前端**：Vue 3 + Vite + Vant (H5 移动端)
- **后端**：Node.js + Express
- **数据库**：SQLite (better-sqlite3)
- **AI**：OpenAI API (可选，无配置时使用规则引擎)

## 项目结构

```
cat_one/
├── frontend/          # 前端项目
│   ├── src/
│   │   ├── views/    # 页面组件
│   │   ├── components/  # 公共组件
│   │   ├── router/   # 路由配置
│   │   ├── stores/   # 状态管理 (Pinia)
│   │   ├── api/      # API 接口
│   │   └── styles/   # 样式文件
│   └── package.json
├── backend/           # 后端项目
│   ├── src/
│   │   ├── routes/    # 路由
│   │   ├── services/  # 业务逻辑
│   │   └── models/    # 数据模型
│   └── package.json
├── knowledge-base/    # 症状知识库
│   └── symptoms.json
├── docs/              # 文档
├── 需求文档.md
└── README.md
```

## 快速开始

### 1. 安装依赖

```bash
# 安装所有依赖
npm run install:all

# 或分别安装
cd frontend && npm install
cd ../backend && npm install
```

### 2. 配置环境变量（可选）

```bash
# 复制环境变量模板
cp backend/.env.example backend/.env

# 编辑 .env 文件，填入 OpenAI API Key（可选）
# OPENAI_API_KEY=sk-xxx
```

### 3. 启动项目

```bash
# 同时启动前后端
npm run dev

# 或分别启动
npm run dev:backend  # 后端 http://localhost:3001
npm run dev:frontend # 前端 http://localhost:3000
```

### 4. 访问应用

打开浏览器访问：http://localhost:3000

## API 接口

### 猫咪管理

- `GET /api/cats` - 获取猫咪列表
- `POST /api/cats` - 添加猫咪
- `PUT /api/cats/:id` - 更新猫咪信息
- `DELETE /api/cats/:id` - 删除猫咪

### 问诊

- `POST /api/diagnosis/start` - 开始问诊
- `POST /api/diagnosis/chat` - 发送消息
- `POST /api/diagnosis/end/:sessionId` - 结束问诊

### 病历

- `GET /api/diagnosis/records` - 获取病历列表
- `GET /api/diagnosis/:id` - 获取病历详情

## 严重程度分级

| 等级 | 标识 | 说明 | 建议措施 |
|------|------|------|----------|
| 轻微 | 🟢 | 症状较轻，可居家观察 | 提供护理建议 |
| 中等 | 🟡 | 需要专业诊断 | 建议就医检查 |
| 紧急 | 🔴 | 可能危及生命 | 立即就医 |

## 免责声明

⚠️ 本系统仅供参考，不替代专业兽医诊断。紧急情况请立即就医！

## License

MIT
