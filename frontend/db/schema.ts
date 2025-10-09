import { integer, sqliteTable, text, real } from "drizzle-orm/sqlite-core";

// ===== 基础数据库表结构 =====
// 保留数据库连接和基本设置，但简化schema

// users: 用户表（基础身份信息）
export const users = sqliteTable("users", {
    id: text().primaryKey(), // 用户ID
    name: text(),
    email: text(),
    avatar: text(), // 头像URL
    createdAt: integer().notNull(),
    updatedAt: integer().notNull(),
});

// vowel_training_sessions: 元音训练会话
export const vowelTrainingSessions = sqliteTable("vowel_training_sessions", {
    id: text().primaryKey(), // 会话ID
    userId: text().notNull(), // 用户ID
    mode: text({ length: 20 }).notNull(), // 'isolated' | 'transition' | 'application'
    targetVowel: text(), // 目标元音 (如 '/iː/')
    audioUrl: text(), // 用户录音文件URL
    analysisResult: text(), // JSON: 分析结果 { f1, f2, accuracy, confidence }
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

