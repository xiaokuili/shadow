# Frontend 设计文档

## 项目概述


## 技术栈

### 核心框架
- **Next.js 15.5.3**: React 全栈框架，支持 App Router
- **React 19.1.0**: 用户界面库
- **TypeScript 5**: 类型安全的 JavaScript 超集

### UI 组件库
- **shadcn UI**: 
- **Lucide React**: 图标库
- **Tailwind CSS 4**: 原子化 CSS 框架

### 数据管理
- **Drizzle ORM 0.44.5**: TypeScript ORM
- **SQLite**: 本地数据库
- **LibSQL Client**: SQLite 客户端

### 音频处理
- **Web Audio API**: 浏览器原生音频 API
- **MediaRecorder API**: 音频录制
- **WebSocket**: 实时通信（预留）

### 开发工具
- **Drizzle Kit**: 数据库迁移工具


## 数据定义
- lib/types: 定义业务类型字段


## core
- lib/core/play-phoneme.ts 实现音标播放
    - 输入：url
    - 输出：播放音频
