import { eq, and, desc, gte, lte } from 'drizzle-orm';
import { db } from '../index';
import { wordMastery } from '../schema';

export interface CreateWordMasteryData {
    id: string;
    userId: string;
    wordId: string;
    wordType: string;
    targetVowel: string;
    masteryLevel: number;
    totalSessions?: number;
    successfulSessions?: number;
    averageAccuracy?: number;
    contextualAccuracy?: number;
    isolatedAccuracy?: number;
    lastTrainingAt?: number;
}

export interface UpdateWordMasteryData {
    masteryLevel?: number;
    totalSessions?: number;
    successfulSessions?: number;
    averageAccuracy?: number;
    contextualAccuracy?: number;
    isolatedAccuracy?: number;
    lastTrainingAt?: number;
}

export interface WordMasteryFilters {
    userId?: string;
    wordId?: string;
    wordType?: string;
    targetVowel?: string;
    minMasteryLevel?: number;
    maxMasteryLevel?: number;
    minTotalSessions?: number;
    maxTotalSessions?: number;
}

// 创建单词掌握度记录
export async function createWordMastery(data: CreateWordMasteryData) {
    const now = Date.now();
    const newMastery = {
        ...data,
        totalSessions: data.totalSessions || 0,
        successfulSessions: data.successfulSessions || 0,
        averageAccuracy: data.averageAccuracy || 0,
        contextualAccuracy: data.contextualAccuracy || 0,
        isolatedAccuracy: data.isolatedAccuracy || 0,
        createdAt: now,
        updatedAt: now,
    };

    return await db.insert(wordMastery).values(newMastery).returning();
}

// 根据ID获取掌握度记录
export async function getWordMasteryById(id: string) {
    const result = await db.select().from(wordMastery).where(eq(wordMastery.id, id)).limit(1);
    return result[0] || null;
}

// 根据用户ID和单词ID获取掌握度记录
export async function getWordMasteryByUserAndWord(userId: string, wordId: string) {
    const result = await db.select().from(wordMastery)
        .where(and(
            eq(wordMastery.userId, userId),
            eq(wordMastery.wordId, wordId)
        ))
        .limit(1);
    return result[0] || null;
}

// 获取所有掌握度记录
export async function getAllWordMastery(limit = 100, offset = 0) {
    return await db.select().from(wordMastery)
        .orderBy(desc(wordMastery.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据条件搜索掌握度记录
export async function searchWordMastery(filters: WordMasteryFilters, limit = 100, offset = 0) {
    let query = db.select().from(wordMastery);

    const conditions = [];
    if (filters.userId) {
        conditions.push(eq(wordMastery.userId, filters.userId));
    }
    if (filters.wordId) {
        conditions.push(eq(wordMastery.wordId, filters.wordId));
    }
    if (filters.wordType) {
        conditions.push(eq(wordMastery.wordType, filters.wordType));
    }
    if (filters.targetVowel) {
        conditions.push(eq(wordMastery.targetVowel, filters.targetVowel));
    }
    if (filters.minMasteryLevel !== undefined) {
        conditions.push(gte(wordMastery.masteryLevel, filters.minMasteryLevel));
    }
    if (filters.maxMasteryLevel !== undefined) {
        conditions.push(lte(wordMastery.masteryLevel, filters.maxMasteryLevel));
    }
    if (filters.minTotalSessions !== undefined) {
        conditions.push(gte(wordMastery.totalSessions, filters.minTotalSessions));
    }
    if (filters.maxTotalSessions !== undefined) {
        conditions.push(lte(wordMastery.totalSessions, filters.maxTotalSessions));
    }

    if (conditions.length > 0) {
        query = query.where(and(...conditions));
    }

    return await query
        .orderBy(desc(wordMastery.masteryLevel))
        .limit(limit)
        .offset(offset);
}

// 根据用户ID获取掌握度记录
export async function getWordMasteryByUserId(userId: string, limit = 100, offset = 0) {
    return await db.select().from(wordMastery)
        .where(eq(wordMastery.userId, userId))
        .orderBy(desc(wordMastery.masteryLevel))
        .limit(limit)
        .offset(offset);
}

// 根据用户ID和单词类型获取掌握度记录
export async function getWordMasteryByUserAndType(userId: string, wordType: string, limit = 100, offset = 0) {
    return await db.select().from(wordMastery)
        .where(and(
            eq(wordMastery.userId, userId),
            eq(wordMastery.wordType, wordType)
        ))
        .orderBy(desc(wordMastery.masteryLevel))
        .limit(limit)
        .offset(offset);
}

// 根据用户ID和目标元音获取掌握度记录
export async function getWordMasteryByUserAndVowel(userId: string, targetVowel: string, limit = 100, offset = 0) {
    return await db.select().from(wordMastery)
        .where(and(
            eq(wordMastery.userId, userId),
            eq(wordMastery.targetVowel, targetVowel)
        ))
        .orderBy(desc(wordMastery.masteryLevel))
        .limit(limit)
        .offset(offset);
}

// 获取用户掌握度最高的单词
export async function getTopWordMasteryByUserId(userId: string, limit = 10) {
    return await db.select().from(wordMastery)
        .where(eq(wordMastery.userId, userId))
        .orderBy(desc(wordMastery.masteryLevel))
        .limit(limit);
}

// 获取用户掌握度最低的单词
export async function getBottomWordMasteryByUserId(userId: string, limit = 10) {
    return await db.select().from(wordMastery)
        .where(eq(wordMastery.userId, userId))
        .orderBy(wordMastery.masteryLevel)
        .limit(limit);
}

// 获取用户需要重点练习的单词（掌握度低于阈值）
export async function getWeakWordMasteryByUserId(userId: string, threshold = 70, limit = 20) {
    return await db.select().from(wordMastery)
        .where(and(
            eq(wordMastery.userId, userId),
            lte(wordMastery.masteryLevel, threshold)
        ))
        .orderBy(wordMastery.masteryLevel)
        .limit(limit);
}

// 获取用户语境准确度最高的单词
export async function getTopContextualAccuracyByUserId(userId: string, limit = 10) {
    return await db.select().from(wordMastery)
        .where(eq(wordMastery.userId, userId))
        .orderBy(desc(wordMastery.contextualAccuracy))
        .limit(limit);
}

// 获取用户独立准确度最高的单词
export async function getTopIsolatedAccuracyByUserId(userId: string, limit = 10) {
    return await db.select().from(wordMastery)
        .where(eq(wordMastery.userId, userId))
        .orderBy(desc(wordMastery.isolatedAccuracy))
        .limit(limit);
}

// 更新掌握度记录
export async function updateWordMastery(id: string, data: UpdateWordMasteryData) {
    const updateData = {
        ...data,
        updatedAt: Date.now(),
    };

    return await db.update(wordMastery)
        .set(updateData)
        .where(eq(wordMastery.id, id))
        .returning();
}

// 根据用户ID和单词ID更新掌握度记录
export async function updateWordMasteryByUserAndWord(userId: string, wordId: string, data: UpdateWordMasteryData) {
    const updateData = {
        ...data,
        updatedAt: Date.now(),
    };

    return await db.update(wordMastery)
        .set(updateData)
        .where(and(
            eq(wordMastery.userId, userId),
            eq(wordMastery.wordId, wordId)
        ))
        .returning();
}

// 删除掌握度记录
export async function deleteWordMastery(id: string) {
    return await db.delete(wordMastery).where(eq(wordMastery.id, id)).returning();
}

// 批量删除掌握度记录
export async function deleteWordMasteryRecords(ids: string[]) {
    return await db.delete(wordMastery).where(eq(wordMastery.id, ids[0])).returning();
}

// 根据用户ID删除所有掌握度记录
export async function deleteWordMasteryByUserId(userId: string) {
    return await db.delete(wordMastery).where(eq(wordMastery.userId, userId)).returning();
}

// 检查掌握度记录是否存在
export async function wordMasteryExists(id: string) {
    const result = await db.select({ id: wordMastery.id }).from(wordMastery).where(eq(wordMastery.id, id)).limit(1);
    return result.length > 0;
}

// 检查用户和单词的掌握度记录是否存在
export async function wordMasteryExistsByUserAndWord(userId: string, wordId: string) {
    const result = await db.select({ id: wordMastery.id }).from(wordMastery)
        .where(and(
            eq(wordMastery.userId, userId),
            eq(wordMastery.wordId, wordId)
        ))
        .limit(1);
    return result.length > 0;
}

// 获取掌握度记录总数
export async function getWordMasteryCount() {
    const result = await db.select({ count: wordMastery.id }).from(wordMastery);
    return result.length;
}

// 根据用户ID获取掌握度记录数量
export async function getWordMasteryCountByUserId(userId: string) {
    const result = await db.select({ count: wordMastery.id }).from(wordMastery).where(eq(wordMastery.userId, userId));
    return result.length;
}

// 根据单词类型获取掌握度记录数量
export async function getWordMasteryCountByType(userId: string, wordType: string) {
    const result = await db.select({ count: wordMastery.id }).from(wordMastery)
        .where(and(
            eq(wordMastery.userId, userId),
            eq(wordMastery.wordType, wordType)
        ));
    return result.length;
}

// 获取用户平均掌握度
export async function getAverageWordMasteryByUserId(userId: string) {
    const result = await db.select({ avg: wordMastery.masteryLevel }).from(wordMastery).where(eq(wordMastery.userId, userId));
    return result[0]?.avg || 0;
}

// 获取用户平均语境准确度
export async function getAverageContextualAccuracyByUserId(userId: string) {
    const result = await db.select({ avg: wordMastery.contextualAccuracy }).from(wordMastery).where(eq(wordMastery.userId, userId));
    return result[0]?.avg || 0;
}

// 获取用户平均独立准确度
export async function getAverageIsolatedAccuracyByUserId(userId: string) {
    const result = await db.select({ avg: wordMastery.isolatedAccuracy }).from(wordMastery).where(eq(wordMastery.userId, userId));
    return result[0]?.avg || 0;
}
