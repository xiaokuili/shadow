# 🎯 英语元音发音训练系统 - 项目目录结构

## 📁 完整目录结构

```
frontend/
├── app/                                    # Next.js App Router
│   ├── (training)/                         # 训练模块路由组
│   │   ├── isolated/                       # 独立训练页面
│   │   │   └── page.tsx                    # 独立训练主页面
│   │   ├── transition/                     # 转场训练页面
│   │   │   └── page.tsx                    # 转场训练主页面
│   │   ├── application/                    # 应用训练页面
│   │   │   └── page.tsx                    # 应用训练主页面
│   │   └── layout.tsx                      # 训练模块布局
│   │
│   ├── api/                                # API 路由
│   │   ├── training/                       # 训练相关API
│   │   │   ├── isolated/
│   │   │   │   └── route.ts                # 独立训练API
│   │   │   ├── transition/
│   │   │   │   └── route.ts                # 转场训练API
│   │   │   ├── application/
│   │   │   │   └── route.ts                # 应用训练API
│   │   │   └── analyze/
│   │   │       └── route.ts                # 语音分析API
│   │   │
│   │   ├── progress/                       # 进度相关API
│   │   │   ├── route.ts                    # 进度查询API
│   │   │   └── [userId]/
│   │   │       └── route.ts                # 用户进度API
│   │   │
│   │   └── audio/                          # 音频处理API
│   │       ├── upload/
│   │       │   └── route.ts                # 音频上传API
│   │       └── analyze/
│   │           └── route.ts                # 音频分析API
│   │
│   ├── globals.css                         # 全局样式
│   ├── layout.tsx                          # 根布局
│   └── page.tsx                            # 首页
│
├── components/                             # 组件目录
│   ├── ui/                                 # shadcn/ui 基础组件
│   │   ├── button.tsx                      # 按钮组件
│   │   ├── input.tsx                       # 输入框组件
│   │   ├── progress.tsx                    # 进度条组件
│   │   ├── card.tsx                        # 卡片组件
│   │   ├── badge.tsx                       # 徽章组件
│   │   ├── dialog.tsx                      # 对话框组件
│   │   ├── toast.tsx                       # 提示组件
│   │   └── index.ts                        # 统一导出
│   │
│   ├── shared/                             # 共享功能组件
│   │   ├── audio/                          # 音频相关组件
│   │   │   ├── AudioRecorder.tsx           # 录音组件
│   │   │   ├── AudioPlayer.tsx             # 播放组件
│   │   │   ├── AudioUpload.tsx             # 上传组件
│   │   │   ├── AudioAnalyzer.tsx           # 音频分析组件
│   │   │   └── index.ts                    # 统一导出
│   │   │
│   │   ├── visualization/                  # 可视化组件
│   │   │   ├── CoordinateChart.tsx         # F1/F2坐标图
│   │   │   ├── StatsChart.tsx              # 统计图表
│   │   │   ├── ComparisonView.tsx          # 对比分析组件
│   │   │   ├── ProgressChart.tsx           # 进度图表
│   │   │   ├── TrajectoryView.tsx          # 轨迹可视化
│   │   │   └── index.ts                    # 统一导出
│   │   │
│   │   ├── data/                           # 数据展示组件
│   │   │   ├── DataList.tsx                # 通用列表组件
│   │   │   ├── InfoPanel.tsx               # 信息面板组件
│   │   │   ├── StatsPanel.tsx              # 统计面板组件
│   │   │   └── index.ts                    # 统一导出
│   │   │
│   │   └── index.ts                        # 共享组件统一导出
│   │
│   ├── training/                           # 训练模块组件 (包含所有训练模式，如独立训练、对比训练等)
│   │   ├── isolated/                       # 独立训练组件 (Focus: 一次只训练一个元音，实现舌位定点)
│   │   │                                   # Layout: 
│   │   │                                   #  ┌─────────────────────────────────────────────┐
│   │   │                                   #  │ VowelStats (训练统计)                      │
│   │   │                                   #  └─────────────────────────────────────────────┘
│   │   │                                   #  ┌─────────────────────────────────────────────┐
│   │   │                                   #  │ VowelList (元音选择列表)                  │
│   │   │                                   #  └─────────────────────────────────────────────┘
│   │   │                                   #  ┌─────────────────────────────────────────────┐
│   │   │                                   #  │ VowelGuide (选中元音的指导信息)             │
│   │   │                                   #  │ ┌─────────────┐ ┌─────────────┐         │
│   │   │                                   #  │ │ 元音信息    │ │VowelChart   │         │
│   │   │                                   #  │ │ (F1/F2目标) │ │(四边形图)   │         │
│   │   │                                   #  │ │ [提交按钮]  │ │             │         │
│   │   │                                   #  │ └─────────────┘ └─────────────┘         │
│   │   │                                   #  └─────────────────────────────────────────────┘
│   │   │                                   #  ┌─────────────────────────────────────────────┐
│   │   │                                   #  │ VowelFeedback (提交后的反馈结果)            │
│   │   │                                   #  │ ┌─────────────┐ ┌─────────────┐         │
│   │   │                                   #  │ │ 文本反馈    │ │ 覆盖VowelChart│       │
│   │   │                                   #  │ │ (F1/F2数值) │ │ (发音点)    │         │
│   │   │                                   #  │ │ (偏差分析)  │ │             │         │
│   │   │                                   #  │ └─────────────┘ └─────────────┘         │
│   │   │                                   #  └─────────────────────────────────────────────┘
│   │   │   ├── VowelList.tsx               # 元音列表组件 (展示所有可供选择的元音，如 /iː/, /uː/, /æ/，并处理元音切换逻辑)
│   │   │   ├── VowelGuide.tsx              # 元音指导容器 (展示当前元音的发音指导信息：符号、舌位、中文提示、目标F1/F2值，包含VowelChart)
│   │   │   │   └── VowelChart.tsx          # 元音四边形图组件 (绘制静态元音四边形图，标记目标位置，作为VowelGuide的子组件)
│   │   │   ├── VowelFeedback.tsx           # 发音反馈组件 (显示用户发音的实时反馈：发音点、F1/F2数值、偏差分析)
│   │   │   ├── VowelStats.tsx              # 训练统计组件 (显示用户在单个元音上的累计表现：平均精准度、历史趋势、成功次数)
│   │   │   └── index.ts                    # 统一导出 (将此目录下所有组件统一导出，方便外部模块调用)
│   │   │
│   │   ├── transition/                     # 转场训练组件
│   │   │   ├── TransitionPatternList.tsx   # 转场模式列表
│   │   │   ├── TransitionGuide.tsx         # 转场引导组件
│   │   │   ├── TransitionStats.tsx         # 转场统计组件
│   │   │   ├── TransitionCanvas.tsx        # 转场训练画布
│   │   │   └── index.ts                    # 统一导出
│   │   │
│   │   ├── application/                    # 应用训练组件
│   │   │   ├── WordSentenceList.tsx        # 单词/句子列表
│   │   │   ├── WordInfoPanel.tsx           # 单词信息面板
│   │   │   ├── ApplicationStats.tsx        # 应用统计组件
│   │   │   ├── ApplicationCanvas.tsx       # 应用训练画布
│   │   │   └── index.ts                    # 统一导出
│   │   │
│   │   └── index.ts                        # 训练组件统一导出
│   │
│   └── layout/                             # 布局组件
│       ├── Header.tsx                      # 页面头部
│       ├── Sidebar.tsx                     # 侧边栏
│       ├── Footer.tsx                      # 页面底部
│       └── TrainingLayout.tsx              # 训练页面布局
│
├── lib/                                    # 工具库
│   ├── audio/                              # 音频处理工具
│   │   ├── recorder.ts                     # 录音工具
│   │   ├── player.ts                       # 播放工具
│   │   ├── analyzer.ts                     # 分析工具
│   │   ├── format.ts                       # 格式转换
│   │   └── utils.ts                        # 音频工具函数
│   │
│   ├── visualization/                      # 可视化工具
│   │   ├── coordinate.ts                   # 坐标转换
│   │   ├── chart.ts                        # 图表绘制
│   │   ├── animation.ts                    # 动画效果
│   │   ├── svg.ts                          # SVG工具
│   │   └── utils.ts                        # 可视化工具函数
│   │
│   ├── training/                           # 训练逻辑
│   │   ├── isolated.ts                     # 独立训练逻辑
│   │   ├── transition.ts                   # 转场训练逻辑
│   │   ├── application.ts                  # 应用训练逻辑
│   │   ├── progress.ts                     # 进度计算
│   │   └── utils.ts                        # 训练工具函数
│   │
│   ├── data/                               # 数据管理
│   │   ├── vowels.ts                       # 元音数据
│   │   ├── patterns.ts                     # 转场模式数据
│   │   ├── words.ts                        # 单词/句子数据
│   │   ├── constants.ts                    # 系统常量
│   │   └── types.ts                        # 类型定义
│   │
│   ├── api/                                # API 工具
│   │   ├── client.ts                       # API客户端
│   │   ├── training.ts                     # 训练API
│   │   ├── progress.ts                     # 进度API
│   │   └── audio.ts                        # 音频API
│   │
│   └── utils.ts                            # 通用工具函数
│
├── db/                                     # 数据库
│   ├── schema.ts                           # 数据库模式
│   ├── migrations/                         # 数据库迁移
│   │   ├── 001_add_vowel_training.sql      # 添加元音训练表
│   │   ├── 002_add_progress_tracking.sql   # 添加进度跟踪表
│   │   └── 003_add_audio_analysis.sql      # 添加音频分析表
│   │
│   └── queries/                            # 查询函数
│       ├── training.ts                     # 训练数据查询
│       ├── progress.ts                     # 进度数据查询
│       ├── analytics.ts                    # 分析数据查询
│       └── user.ts                         # 用户数据查询
│
├── public/                                 # 静态资源
│   ├── images/                             # 图片资源
│   │   ├── mouth-profiles/                 # 口腔剖面图
│   │   │   ├── i.png                       # /iː/ 发音图
│   │   │   ├── ɪ.png                       # /ɪ/ 发音图
│   │   │   ├── e.png                       # /e/ 发音图
│   │   │   ├── æ.png                       # /æ/ 发音图
│   │   │   ├── ɑ.png                       # /ɑː/ 发音图
│   │   │   ├── ɔ.png                       # /ɔː/ 发音图
│   │   │   ├── ʊ.png                       # /ʊ/ 发音图
│   │   │   └── u.png                       # /uː/ 发音图
│   │   │
│   │   ├── icons/                          # 图标资源
│   │   │   ├── tongue.svg                  # 舌头图标
│   │   │   ├── lips.svg                    # 嘴唇图标
│   │   │   ├── microphone.svg              # 麦克风图标
│   │   │   ├── play.svg                    # 播放图标
│   │   │   ├── pause.svg                   # 暂停图标
│   │   │   └── upload.svg                  # 上传图标
│   │   │
│   │   └── backgrounds/                    # 背景图片
│   │       ├── training-bg.jpg             # 训练背景
│   │       └── chart-bg.png                # 图表背景
│   │
│   ├── audio/                              # 音频资源
│   │   ├── vowels/                         # 标准元音发音
│   │   │   ├── i.mp3                       # /iː/ 标准发音
│   │   │   ├── ɪ.mp3                       # /ɪ/ 标准发音
│   │   │   ├── e.mp3                       # /e/ 标准发音
│   │   │   ├── æ.mp3                       # /æ/ 标准发音
│   │   │   ├── ɑ.mp3                       # /ɑː/ 标准发音
│   │   │   ├── ɔ.mp3                       # /ɔː/ 标准发音
│   │   │   ├── ʊ.mp3                       # /ʊ/ 标准发音
│   │   │   └── u.mp3                       # /uː/ 标准发音
│   │   │
│   │   ├── words/                          # 单词发音
│   │   │   ├── sheep.mp3                   # sheep 发音
│   │   │   ├── ship.mp3                    # ship 发音
│   │   │   ├── beat.mp3                    # beat 发音
│   │   │   ├── bit.mp3                     # bit 发音
│   │   │   ├── pool.mp3                    # pool 发音
│   │   │   ├── pull.mp3                    # pull 发音
│   │   │   └── ...                         # 更多单词
│   │   │
│   │   └── sentences/                      # 句子发音
│   │       ├── sheep-sentence.mp3          # 包含sheep的句子
│   │       ├── ship-sentence.mp3           # 包含ship的句子
│   │       └── ...                         # 更多句子
│   │
│   └── data/                               # 静态数据文件
│       ├── vowel-data.json                 # 元音数据
│       ├── transition-patterns.json        # 转场模式数据
│       ├── word-sentences.json             # 单词句子数据
│       └── training-config.json            # 训练配置
│
├── types/                                  # 类型定义
│   ├── training.ts                         # 训练相关类型
│   ├── audio.ts                            # 音频相关类型
│   ├── visualization.ts                    # 可视化相关类型
│   ├── api.ts                              # API相关类型
│   └── index.ts                            # 类型统一导出
│
├── hooks/                                  # 自定义Hooks
│   ├── useAudioRecorder.ts                 # 录音Hook
│   ├── useAudioPlayer.ts                   # 播放Hook
│   ├── useTrainingProgress.ts              # 训练进度Hook
│   ├── useVowelAnalysis.ts                 # 元音分析Hook
│   └── useLocalStorage.ts                  # 本地存储Hook
│
├── store/                                  # 状态管理
│   ├── trainingStore.ts                    # 训练状态
│   ├── audioStore.ts                       # 音频状态
│   ├── progressStore.ts                    # 进度状态
│   └── index.ts                            # 状态统一导出
│
├── styles/                                 # 样式文件
│   ├── globals.css                         # 全局样式
│   ├── components.css                      # 组件样式
│   ├── training.css                        # 训练模块样式
│   └── animations.css                      # 动画样式
│
├── config/                                 # 配置文件
│   ├── training.ts                         # 训练配置
│   ├── audio.ts                            # 音频配置
│   ├── visualization.ts                    # 可视化配置
│   └── constants.ts                        # 常量配置
│
├── utils/                                  # 工具函数
│   ├── format.ts                           # 格式化工具
│   ├── validation.ts                       # 验证工具
│   ├── calculation.ts                      # 计算工具
│   └── helpers.ts                          # 辅助工具
│
├── tests/                                  # 测试文件
│   ├── components/                         # 组件测试
│   ├── lib/                                # 工具测试
│   ├── api/                                # API测试
│   └── __mocks__/                          # 模拟数据
│
├── docs/                                   # 文档
│   ├── API.md                              # API文档
│   ├── COMPONENTS.md                       # 组件文档
│   ├── TRAINING.md                         # 训练逻辑文档
│   └── DEPLOYMENT.md                       # 部署文档
│
├── components.json                         # shadcn/ui 配置
├── package.json                            # 项目依赖
├── tsconfig.json                           # TypeScript配置
├── tailwind.config.js                      # Tailwind配置
├── next.config.js                          # Next.js配置
└── README.md                               # 项目说明
```

## 🎯 核心模块说明

### 1. 训练模块 (training/)
- **独立训练**: 单个元音精准发音训练
- **转场训练**: 元音间平滑转换训练
- **应用训练**: 实际语境中的发音训练

### 2. 共享组件 (shared/)
- **音频组件**: 录音、播放、上传、分析
- **可视化组件**: 坐标图、统计图、对比分析
- **数据组件**: 列表、面板、统计展示

### 3. 工具库 (lib/)
- **音频处理**: 录音、播放、格式转换、分析
- **可视化**: 坐标转换、图表绘制、动画效果
- **训练逻辑**: 各训练模式的业务逻辑
- **数据管理**: 元音、模式、单词数据

### 4. 静态资源 (public/)
- **图片资源**: 口腔剖面图、图标、背景
- **音频资源**: 标准发音、单词发音、句子发音
- **数据文件**: JSON格式的静态数据

## 🚀 开发优先级

### 第一阶段: 基础架构 (2周)
1. 设置目录结构
2. 配置 shadcn/ui
3. 创建基础数据文件
4. 实现核心工具函数

### 第二阶段: 核心功能 (4周)
1. 实现 F1/F2 坐标图组件
2. 实现录音和播放功能
3. 创建训练页面布局
4. 集成语音分析API

### 第三阶段: 训练模块 (6周)
1. 独立训练模块
2. 转场训练模块
3. 应用训练模块
4. 进度跟踪系统

### 第四阶段: 优化完善 (4周)
1. 用户体验优化
2. 性能优化
3. 测试和调试
4. 文档完善

## 📊 技术栈总结

- **前端框架**: Next.js 14 + React 18 + TypeScript
- **UI组件**: shadcn/ui + Tailwind CSS
- **状态管理**: Zustand (轻量级)
- **音频处理**: Web Audio API + MediaRecorder
- **可视化**: SVG + Canvas + D3.js (可选)
- **数据库**: SQLite + Drizzle ORM
- **语音分析**: Python + Parselmouth (后端服务)
- **部署**: Vercel (前端) + Railway (后端)

这个目录结构设计考虑了：
- 模块化和可维护性
- 组件复用性
- 类型安全
- 性能优化
- 扩展性
