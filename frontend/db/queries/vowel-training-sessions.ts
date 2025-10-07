import { eq, and, desc, gte, lte } from 'drizzle-orm';
import { db } from '../index';
import { vowelTrainingSessions } from '../schema';

export interface CreateVowelTrainingSessionData {
    id: string;
    userId: string;
    mode: string;
    targetVowel?: string;
    targetPattern?: string;
    targetWord?: string;
    audioUrl?: string;
    analysisResult?: string; // JSON string
    sessionData?: string; // JSON string
}

export interface UpdateVowelTrainingSessionData {
    mode?: string;
    targetVowel?: string;
    targetPattern?: string;
    targetWord?: string;
    audioUrl?: string;
    analysisResult?: string; // JSON string
    sessionData?: string; // JSON string
}

export interface VowelTrainingSessionFilters {
    userId?: string;
    mode?: string;
    targetVowel?: string;
    targetPattern?: string;
    targetWord?: string;
    startDate?: number;
    endDate?: number;
}

// 创建元音训练会话
export async function createVowelTrainingSession(data: CreateVowelTrainingSessionData) {
    const now = Date.now();
    const newSession = {
        ...data,
        createdAt: now,
        updatedAt: now,
    };

    return await db.insert(vowelTrainingSessions).values(newSession).returning();
}

// 根据ID获取会话
export async function getVowelTrainingSessionById(id: string) {
    const result = await db.select().from(vowelTrainingSessions).where(eq(vowelTrainingSessions.id, id)).limit(1);
    return result[0] || null;
}

// 获取所有会话
export async function getAllVowelTrainingSessions(limit = 100, offset = 0) {
    return await db.select().from(vowelTrainingSessions)
        .orderBy(desc(vowelTrainingSessions.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据条件搜索会话
export async function searchVowelTrainingSessions(filters: VowelTrainingSessionFilters, limit = 100, offset = 0) {
    let query = db.select().from(vowelTrainingSessions);

    const conditions = [];
    if (filters.userId) {
        conditions.push(eq(vowelTrainingSessions.userId, filters.userId));
    }
    if (filters.mode) {
        conditions.push(eq(vowelTrainingSessions.mode, filters.mode));
    }
    if (filters.targetVowel) {
        conditions.push(eq(vowelTrainingSessions.targetVowel, filters.targetVowel));
    }
    if (filters.targetPattern) {
        conditions.push(eq(vowelTrainingSessions.targetPattern, filters.targetPattern));
    }
    if (filters.targetWord) {
        conditions.push(eq(vowelTrainingSessions.targetWord, filters.targetWord));
    }
    if (filters.startDate) {
        conditions.push(gte(vowelTrainingSessions.createdAt, filters.startDate));
    }
    if (filters.endDate) {
        conditions.push(lte(vowelTrainingSessions.createdAt, filters.endDate));
    }

    if (conditions.length > 0) {
        query = query.where(and(...conditions));
    }

    return await query
        .orderBy(desc(vowelTrainingSessions.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据用户ID获取会话
export async function getVowelTrainingSessionsByUserId(userId: string, limit = 100, offset = 0) {
    return await db.select().from(vowelTrainingSessions)
        .where(eq(vowelTrainingSessions.userId, userId))
        .orderBy(desc(vowelTrainingSessions.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据用户ID和模式获取会话
export async function getVowelTrainingSessionsByUserAndMode(userId: string, mode: string, limit = 100, offset = 0) {
    return await db.select().from(vowelTrainingSessions)
        .where(and(
            eq(vowelTrainingSessions.userId, userId),
            eq(vowelTrainingSessions.mode, mode)
        ))
        .orderBy(desc(vowelTrainingSessions.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据用户ID和目标元音获取会话
export async function getVowelTrainingSessionsByUserAndVowel(userId: string, targetVowel: string, limit = 100, offset = 0) {
    return await db.select().from(vowelTrainingSessions)
        .where(and(
            eq(vowelTrainingSessions.userId, userId),
            eq(vowelTrainingSessions.targetVowel, targetVowel)
        ))
        .orderBy(desc(vowelTrainingSessions.createdAt))
        .limit(limit)
        .offset(offset);
}

// 获取用户最近的会话
export async function getRecentVowelTrainingSessionsByUserId(userId: string, limit = 10) {
    return await db.select().from(vowelTrainingSessions)
        .where(eq(vowelTrainingSessions.userId, userId))
        .orderBy(desc(vowelTrainingSessions.createdAt))
        .limit(limit);
}

// 更新会话
export async function updateVowelTrainingSession(id: string, data: UpdateVowelTrainingSessionData) {
    const updateData = {
        ...data,
        updatedAt: Date.now(),
    };

    return await db.update(vowelTrainingSessions)
        .set(updateData)
        .where(eq(vowelTrainingSessions.id, id))
        .returning();
}

// 删除会话
export async function deleteVowelTrainingSession(id: string) {
    return await db.delete(vowelTrainingSessions).where(eq(vowelTrainingSessions.id, id)).returning();
}

// 批量删除会话
export async function deleteVowelTrainingSessions(ids: string[]) {
    return await db.delete(vowelTrainingSessions).where(eq(vowelTrainingSessions.id, ids[0])).returning();
}

// 根据用户ID删除所有会话
export async function deleteVowelTrainingSessionsByUserId(userId: string) {
    return await db.delete(vowelTrainingSessions).where(eq(vowelTrainingSessions.userId, userId)).returning();
}

// 检查会话是否存在
export async function vowelTrainingSessionExists(id: string) {
    const result = await db.select({ id: vowelTrainingSessions.id }).from(vowelTrainingSessions).where(eq(vowelTrainingSessions.id, id)).limit(1);
    return result.length > 0;
}

// 获取会话总数
export async function getVowelTrainingSessionCount() {
    const result = await db.select({ count: vowelTrainingSessions.id }).from(vowelTrainingSessions);
    return result.length;
}

// 根据用户ID获取会话数量
export async function getVowelTrainingSessionCountByUserId(userId: string) {
    const result = await db.select({ count: vowelTrainingSessions.id }).from(vowelTrainingSessions).where(eq(vowelTrainingSessions.userId, userId));
    return result.length;
}

// 根据模式获取会话数量
export async function getVowelTrainingSessionCountByMode(mode: string) {
    const result = await db.select({ count: vowelTrainingSessions.id }).from(vowelTrainingSessions).where(eq(vowelTrainingSessions.mode, mode));
    return result.length;
}
