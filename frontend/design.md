# Frontend 设计文档

## 项目概述

这是一个基于 Next.js 15 的元音发音训练前端应用，专注于 DJ 音标舌位精准发音训练。应用提供独立的元音训练功能，通过音频录制、实时分析和可视化反馈来帮助用户改善发音准确性。

### 核心功能
- **元音选择与指导**: 提供 11 个标准元音的详细发音指导
- **音频录制**: 支持高质量音频录制和播放
- **实时分析**: 通过 F1/F2 频率分析评估发音准确性
- **可视化反馈**: 通过元音位置图展示目标发音与用户发音的对比
- **训练统计**: 记录和分析用户的训练进度

## 技术栈

### 核心框架
- **Next.js 15.5.3**: React 全栈框架，支持 App Router
- **React 19.1.0**: 用户界面库
- **TypeScript 5**: 类型安全的 JavaScript 超集

### UI 组件库
- **Radix UI**: 无样式组件库
  - `@radix-ui/react-progress`: 进度条组件
  - `@radix-ui/react-slot`: 插槽组件
- **Lucide React**: 图标库
- **Tailwind CSS 4**: 原子化 CSS 框架
- **Class Variance Authority**: 样式变体管理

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
- **TSX**: TypeScript 执行器
- **PostCSS**: CSS 后处理器

## 模块分层架构

### 1. 表现层 (Presentation Layer)

#### 1.1 页面组件 (Pages)
```
app/
├── layout.tsx              # 根布局组件
├── page.tsx                # 首页（空实现）
└── vowel/
    ├── layout.tsx          # 元音训练布局
    └── single/
        └── page.tsx        # 独立训练页面
```


#### 1.2 UI 组件 (Components)
```
components/
├── ui/                     # 基础 UI 组件
│   ├── badge.tsx
│   ├── button.tsx
│   └── card.tsx
├── shared/                 # 共享组件
│   └── SpeakingSubmit.tsx  # 录音提交组件
└── vowel/single/           # 元音训练专用组件
    ├── VowelList.tsx       # 元音选择列表
    ├── VowelGuide.tsx      # 发音指导
    ├── VowelChart.tsx      # 元音位置图
    ├── VowelStats.tsx      # 训练统计
    ├── VowelFeedback.tsx   # 发音反馈
    └── VowelAudioPlayer.tsx # 音频播放器
```


### 2. 业务逻辑层 (Business Logic Layer)

#### 2.1 服务层架构 (Layered Services)

按照分层架构原则，服务层分为三个层次：

lib/
├── audio-operations.ts    # 录音、播放等前端操作
├── audio-storage.ts       # 文件管理、存储
├── audio-analysis.ts      # 音频分析
└── api/                   # API层（基础设施）
    └── backend-api.ts     # 后端API调用

**输入输出**:
- **输入**: 音频文件、API 请求参数
- **输出**: 分析结果、文件 URL、API 响应

#### 2.2 类型定义 (Types)
```
components/vowel/single/types.ts  # 元音数据类型定义
```

**输入输出**:
- **输入**: 无（静态定义）
- **输出**: TypeScript 类型定义、数据结构

### 3. 数据访问层 (Data Access Layer)

#### 3.1 数据库模式 (Database Schema)
```
db/
├── schema.ts              # 数据库表结构定义
└── index.ts               # 数据库连接配置
```

**输入输出**:
- **输入**: 数据库操作请求
- **输出**: 查询结果、数据持久化

#### 3.2 API 路由 (API Routes)
```
app/api/uploads/audio/route.ts  # 音频上传 API
```

**输入输出**:
- **输入**: HTTP 请求、文件数据
- **输出**: HTTP 响应、文件 URL

### 4. 工具层 (Utility Layer)

#### 4.1 工具函数 (Utils)
```
lib/
└── utils.ts               # 通用工具函数
```

**输入输出**:
- **输入**: 任意参数
- **输出**: 处理后的结果

## 模块详细设计

### 1. 音频管理模块 (AudioManager)

**功能**: 提供完整的音频录制、播放、上传功能

**输入**:
- `RecordingOptions`: 录音配置（采样率、降噪等）
- `AudioFile`: 音频文件对象
- `UploadOptions`: 上传配置

**输出**:
- `AudioFile`: 音频文件对象
- `AudioManagerCallbacks`: 状态回调
- 文件 URL（上传成功后）

**核心方法**:
- `startRecording()`: 开始录音
- `stopRecording()`: 停止录音
- `playAudio()`: 播放音频
- `uploadAudio()`: 上传音频文件

### 2. 音频分析模块 (AudioAnalysis)

**功能**: 提供多种音频分析模式

**输入**:
- `File`: 音频文件
- `AnalysisFunction`: 分析函数类型

**输出**:
- `AnalysisResult`: 分析结果对象
  - `f1f2`: F1/F2 频率数据
  - `waveform`: 波形数据
  - `customMetric`: 自定义指标

**分析模式**:
- `defaultAnalysis`: 默认分析（F1F2 + 波形）
- `f1f2OnlyAnalysis`: 仅 F1F2 分析
- `waveformOnlyAnalysis`: 仅波形分析
- `customAnalysis`: 自定义分析

### 3. API 服务模块 (FetchAPI)

**功能**: 封装后端 API 调用

**输入**:
- `File`: 音频文件
- API 端点路径

**输出**:
- `StandardResponse<T>`: 标准化响应格式
- `AudioF1F2Response`: F1F2 数据响应
- `AudioWaveformResponse`: 波形数据响应

**API 端点**:
- `/audio/f1-f2`: F1F2 频率分析
- `/audio/waveform`: 波形分析
- `/audio/analyze`: 综合分析

### 4. 元音数据模块 (VowelData)

**功能**: 定义元音数据结构和标准值

**输入**:
- 无（静态数据）

**输出**:
- `VowelData[]`: 元音数据数组
- `UserRecordingAnalysis`: 用户录音分析结果
- `PronunciationQuality`: 发音质量评估

**数据结构**:
- 元音符号、名称、描述
- 舌位信息（前后、高低位置）
- 目标 F1/F2 值
- 中文发音提示和技巧

### 5. UI 组件模块

#### 5.1 VowelList 组件
**功能**: 展示可选择的元音列表

**输入**:
- `selectedVowel`: 当前选中的元音 ID
- `onSelectVowel`: 选择回调函数

**输出**:
- 渲染的元音选择界面
- 用户选择事件

#### 5.2 VowelGuide 组件
**功能**: 显示选中元音的详细指导信息

**输入**:
- `selectedVowelId`: 选中的元音 ID

**输出**:
- 元音信息展示
- 发音技巧指导
- 音频播放器

#### 5.3 VowelChart 组件
**功能**: 可视化展示元音位置和用户发音对比

**输入**:
- `selectedVowel`: 目标元音数据
- `userAnalysis`: 用户发音分析结果

**输出**:
- SVG 图表渲染
- 位置对比可视化

#### 5.4 SpeakingSubmit 组件
**功能**: 提供录音、播放、上传功能

**输入**:
- `onAnalysisComplete`: 分析完成回调
- `onSetFeedback`: 反馈设置回调
- `materialId`: 材料 ID

**输出**:
- 录音状态更新
- 音频文件对象
- 用户反馈信息

### 6. 数据库模块

**功能**: 数据持久化存储

**输入**:
- 用户数据
- 训练会话数据
- 音频分析缓存

**输出**:
- 查询结果
- 数据更新确认

**数据表**:
- `users`: 用户信息
- `vowel_training_sessions`: 训练会话
- `audio_analysis_cache`: 分析缓存

## 数据流设计

### 1. 用户录音流程
```
用户点击录音 → AudioManager.startRecording() → MediaRecorder API → 
录音完成 → AudioFile 对象 → 用户播放/重新录音 → 
上传 → API 调用 → 后端分析 → 返回结果 → 前端展示
```

### 2. 音频分析流程
```
AudioFile → AudioAnalysis.default() → FetchAPI.analyzeAudio() → 
后端 F1F2 + 波形分析 → 标准化响应 → 前端结果处理 → 
VowelChart 可视化 → 用户反馈
```

### 3. 元音选择流程
```
VowelList 展示 → 用户选择 → selectedVowel 状态更新 → 
VowelGuide 更新指导信息 → VowelChart 更新目标位置 → 
用户录音 → 分析对比 → 反馈展示
```

## 状态管理

### 1. 组件级状态
- `selectedVowel`: 当前选中的元音
- `analysisResult`: 分析结果
- `isRecording`: 录音状态
- `isPlaying`: 播放状态

### 2. 全局状态
- 用户会话信息
- 训练统计数据
- 音频文件缓存

## 错误处理

### 1. 音频录制错误
- 麦克风权限拒绝
- 设备不支持
- 录音失败

### 2. API 调用错误
- 网络连接失败
- 服务器错误
- 文件上传失败

### 3. 分析错误
- 音频格式不支持
- 分析超时
- 数据解析错误

## 性能优化

### 1. 音频处理优化
- 使用 Web Workers 进行音频分析
- 音频文件压缩和缓存
- 分块上传大文件

### 2. UI 渲染优化
- 组件懒加载
- 虚拟滚动（如果列表很长）
- 图片和音频预加载

### 3. 数据缓存
- 分析结果缓存
- 用户数据本地存储
- API 响应缓存

## 安全考虑

### 1. 文件上传安全
- 文件类型验证
- 文件大小限制
- 恶意文件检测

### 2. 用户数据保护
- 本地数据加密
- 敏感信息脱敏
- 隐私数据清理

## 扩展性设计

### 1. 模块化架构
- 组件高度解耦
- 服务层抽象
- 插件化设计

### 2. 多语言支持
- 国际化框架预留
- 文本内容外部化
- 文化适配考虑

### 3. 多设备适配
- 响应式设计
- 移动端优化
- 跨浏览器兼容

## 部署配置

### 1. 环境变量
- `DB_FILE_NAME`: 数据库文件路径
- `API_BASE_URL`: 后端 API 地址
- `UPLOAD_MAX_SIZE`: 文件上传大小限制

### 2. 构建配置
- Next.js 生产构建
- 静态资源优化
- CDN 配置

### 3. 监控和日志
- 错误监控
- 性能监控
- 用户行为分析

---

*本文档最后更新: 2024年12月*
