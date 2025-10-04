import { integer, sqliteTable, text, real } from "drizzle-orm/sqlite-core";

// ===== 原有表结构 =====

// materials: 学习素材
export const materials = sqliteTable("materials", {
    id: text().primaryKey(), // 例如 youtube_1758551748379（目录名）
    title: text(),
    type: text({ length: 32 }).notNull(), // youtube/bilibili
    lang: text({ length: 8 }), // en
    directory: text().notNull(),
    videoFile: text(),
    transcriptFiles: text(), // JSON 字符串数组
    createdAt: integer().notNull(),
    updatedAt: integer().notNull(),
});

// practices: 练习对象（按句）
export const practices = sqliteTable("practices", {
    id: text().primaryKey(), // `${materialId}-${sentenceIndex}` 或 uuid
    materialId: text().notNull(),
    sentenceIndex: integer().notNull(),
    readings: text(), // JSON 数组: { id, createdAt, audioUrl, notes }
    createdAt: integer().notNull(),
    updatedAt: integer().notNull(),
});

// ===== 元音训练系统新增表结构 =====

// users: 用户表（基础身份信息）
export const users = sqliteTable("users", {
    id: text().primaryKey(), // 用户ID
    name: text(),
    email: text(),
    avatar: text(), // 头像URL
    // preferences 移到 user_progress 表
    createdAt: integer().notNull(),
    updatedAt: integer().notNull(),
});

// vowel_training_sessions: 元音训练会话
export const vowelTrainingSessions = sqliteTable("vowel_training_sessions", {
    id: text().primaryKey(), // 会话ID
    userId: text().notNull(), // 用户ID
    mode: text({ length: 20 }).notNull(), // 'isolated' | 'transition' | 'application'
    targetVowel: text(), // 目标元音 (如 '/iː/')
    targetPattern: text(), // 转场模式ID (转场训练时使用)
    targetWord: text(), // 目标单词/句子 (应用训练时使用)
    audioUrl: text(), // 用户录音文件URL
    analysisResult: text(), // JSON: 分析结果 { f1, f2, accuracy, confidence }
    sessionData: text(), // JSON: 会话相关数据
    createdAt: integer().notNull(),
    updatedAt: integer().notNull(),
});

// vowel_mastery: 元音掌握度
export const vowelMastery = sqliteTable("vowel_mastery", {
    id: text().primaryKey(), // `${userId}-${vowel}`
    userId: text().notNull(),
    vowel: text().notNull(), // 元音符号 (如 '/iː/')
    masteryLevel: real().notNull(), // 掌握度 0-100
    totalSessions: integer().notNull().default(0), // 总训练次数
    successfulSessions: integer().notNull().default(0), // 成功次数
    averageAccuracy: real().notNull().default(0), // 平均准确度
    bestAccuracy: real().notNull().default(0), // 最佳准确度
    lastTrainingAt: integer(), // 最后训练时间
    weakPoints: text(), // JSON: 薄弱点分析
    createdAt: integer().notNull(),
    updatedAt: integer().notNull(),
});

// transition_mastery: 转场模式掌握度
export const transitionMastery = sqliteTable("transition_mastery", {
    id: text().primaryKey(), // `${userId}-${patternId}`
    userId: text().notNull(),
    patternId: text().notNull(), // 转场模式ID
    masteryLevel: real().notNull(), // 掌握度 0-100
    totalSessions: integer().notNull().default(0), // 总训练次数
    successfulSessions: integer().notNull().default(0), // 成功次数
    averageSmoothness: real().notNull().default(0), // 平均平滑度
    bestSmoothness: real().notNull().default(0), // 最佳平滑度
    averageSpeed: real().notNull().default(0), // 平均转场速度
    lastTrainingAt: integer(), // 最后训练时间
    createdAt: integer().notNull(),
    updatedAt: integer().notNull(),
});

// word_mastery: 单词/句子掌握度
export const wordMastery = sqliteTable("word_mastery", {
    id: text().primaryKey(), // `${userId}-${wordId}`
    userId: text().notNull(),
    wordId: text().notNull(), // 单词/句子ID
    wordType: text({ length: 20 }).notNull(), // 'word' | 'sentence'
    targetVowel: text().notNull(), // 目标元音
    masteryLevel: real().notNull(), // 掌握度 0-100
    totalSessions: integer().notNull().default(0), // 总训练次数
    successfulSessions: integer().notNull().default(0), // 成功次数
    averageAccuracy: real().notNull().default(0), // 平均准确度
    contextualAccuracy: real().notNull().default(0), // 语境中的准确度
    isolatedAccuracy: real().notNull().default(0), // 独立训练时的准确度
    lastTrainingAt: integer(), // 最后训练时间
    createdAt: integer().notNull(),
    updatedAt: integer().notNull(),
});

// user_progress: 用户整体进度（只存储无法计算的数据）
export const userProgress = sqliteTable("user_progress", {
    userId: text().primaryKey(),
    // 删除可计算字段：totalTrainingTime, totalSessions, lastTrainingAt
    // 这些数据可以从 vowel_training_sessions 计算得出

    currentStreak: integer().notNull().default(0), // 当前连续训练天数
    longestStreak: integer().notNull().default(0), // 最长连续训练天数
    achievements: text(), // JSON: 成就列表
    weakPoints: text(), // JSON: 整体薄弱点
    trainingGoals: text(), // JSON: 训练目标
    preferences: text(), // JSON: 用户偏好设置（从users表移过来）
    createdAt: integer().notNull(),
    updatedAt: integer().notNull(),
});

// audio_analysis_cache: 音频分析缓存
export const audioAnalysisCache = sqliteTable("audio_analysis_cache", {
    id: text().primaryKey(), // 音频文件hash
    audioHash: text().notNull().unique(), // 音频文件MD5
    analysisResult: text().notNull(), // JSON: 分析结果
    processingTime: integer(), // 处理耗时(毫秒)
    createdAt: integer().notNull(),
    expiresAt: integer().notNull(), // 缓存过期时间
});

// 注意：删除了以下冗余表：
// - trainingStatistics: 可以从其他表计算得出
// - systemConfig: 系统配置放在代码中即可
// - trainingFeedback: 功能不明确，暂时不需要