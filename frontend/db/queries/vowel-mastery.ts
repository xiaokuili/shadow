import { eq, and, desc, gte, lte } from 'drizzle-orm';
import { db } from '../index';
import { vowelMastery } from '../schema';

export interface CreateVowelMasteryData {
    id: string;
    userId: string;
    vowel: string;
    masteryLevel: number;
    totalSessions?: number;
    successfulSessions?: number;
    averageAccuracy?: number;
    bestAccuracy?: number;
    lastTrainingAt?: number;
    weakPoints?: string; // JSON string
}

export interface UpdateVowelMasteryData {
    masteryLevel?: number;
    totalSessions?: number;
    successfulSessions?: number;
    averageAccuracy?: number;
    bestAccuracy?: number;
    lastTrainingAt?: number;
    weakPoints?: string; // JSON string
}

export interface VowelMasteryFilters {
    userId?: string;
    vowel?: string;
    minMasteryLevel?: number;
    maxMasteryLevel?: number;
    minTotalSessions?: number;
    maxTotalSessions?: number;
}

// 创建元音掌握度记录
export async function createVowelMastery(data: CreateVowelMasteryData) {
    const now = Date.now();
    const newMastery = {
        ...data,
        totalSessions: data.totalSessions || 0,
        successfulSessions: data.successfulSessions || 0,
        averageAccuracy: data.averageAccuracy || 0,
        bestAccuracy: data.bestAccuracy || 0,
        createdAt: now,
        updatedAt: now,
    };

    return await db.insert(vowelMastery).values(newMastery).returning();
}

// 根据ID获取掌握度记录
export async function getVowelMasteryById(id: string) {
    const result = await db.select().from(vowelMastery).where(eq(vowelMastery.id, id)).limit(1);
    return result[0] || null;
}

// 根据用户ID和元音获取掌握度记录
export async function getVowelMasteryByUserAndVowel(userId: string, vowel: string) {
    const result = await db.select().from(vowelMastery)
        .where(and(
            eq(vowelMastery.userId, userId),
            eq(vowelMastery.vowel, vowel)
        ))
        .limit(1);
    return result[0] || null;
}

// 获取所有掌握度记录
export async function getAllVowelMastery(limit = 100, offset = 0) {
    return await db.select().from(vowelMastery)
        .orderBy(desc(vowelMastery.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据条件搜索掌握度记录
export async function searchVowelMastery(filters: VowelMasteryFilters, limit = 100, offset = 0) {
    let query = db.select().from(vowelMastery);

    const conditions = [];
    if (filters.userId) {
        conditions.push(eq(vowelMastery.userId, filters.userId));
    }
    if (filters.vowel) {
        conditions.push(eq(vowelMastery.vowel, filters.vowel));
    }
    if (filters.minMasteryLevel !== undefined) {
        conditions.push(gte(vowelMastery.masteryLevel, filters.minMasteryLevel));
    }
    if (filters.maxMasteryLevel !== undefined) {
        conditions.push(lte(vowelMastery.masteryLevel, filters.maxMasteryLevel));
    }
    if (filters.minTotalSessions !== undefined) {
        conditions.push(gte(vowelMastery.totalSessions, filters.minTotalSessions));
    }
    if (filters.maxTotalSessions !== undefined) {
        conditions.push(lte(vowelMastery.totalSessions, filters.maxTotalSessions));
    }

    if (conditions.length > 0) {
        query = query.where(and(...conditions));
    }

    return await query
        .orderBy(desc(vowelMastery.masteryLevel))
        .limit(limit)
        .offset(offset);
}

// 根据用户ID获取掌握度记录
export async function getVowelMasteryByUserId(userId: string, limit = 100, offset = 0) {
    return await db.select().from(vowelMastery)
        .where(eq(vowelMastery.userId, userId))
        .orderBy(desc(vowelMastery.masteryLevel))
        .limit(limit)
        .offset(offset);
}

// 获取用户掌握度最高的元音
export async function getTopVowelMasteryByUserId(userId: string, limit = 10) {
    return await db.select().from(vowelMastery)
        .where(eq(vowelMastery.userId, userId))
        .orderBy(desc(vowelMastery.masteryLevel))
        .limit(limit);
}

// 获取用户掌握度最低的元音
export async function getBottomVowelMasteryByUserId(userId: string, limit = 10) {
    return await db.select().from(vowelMastery)
        .where(eq(vowelMastery.userId, userId))
        .orderBy(vowelMastery.masteryLevel)
        .limit(limit);
}

// 获取用户需要重点练习的元音（掌握度低于阈值）
export async function getWeakVowelMasteryByUserId(userId: string, threshold = 70, limit = 20) {
    return await db.select().from(vowelMastery)
        .where(and(
            eq(vowelMastery.userId, userId),
            lte(vowelMastery.masteryLevel, threshold)
        ))
        .orderBy(vowelMastery.masteryLevel)
        .limit(limit);
}

// 更新掌握度记录
export async function updateVowelMastery(id: string, data: UpdateVowelMasteryData) {
    const updateData = {
        ...data,
        updatedAt: Date.now(),
    };

    return await db.update(vowelMastery)
        .set(updateData)
        .where(eq(vowelMastery.id, id))
        .returning();
}

// 根据用户ID和元音更新掌握度记录
export async function updateVowelMasteryByUserAndVowel(userId: string, vowel: string, data: UpdateVowelMasteryData) {
    const updateData = {
        ...data,
        updatedAt: Date.now(),
    };

    return await db.update(vowelMastery)
        .set(updateData)
        .where(and(
            eq(vowelMastery.userId, userId),
            eq(vowelMastery.vowel, vowel)
        ))
        .returning();
}

// 删除掌握度记录
export async function deleteVowelMastery(id: string) {
    return await db.delete(vowelMastery).where(eq(vowelMastery.id, id)).returning();
}

// 批量删除掌握度记录
export async function deleteVowelMasteryRecords(ids: string[]) {
    return await db.delete(vowelMastery).where(eq(vowelMastery.id, ids[0])).returning();
}

// 根据用户ID删除所有掌握度记录
export async function deleteVowelMasteryByUserId(userId: string) {
    return await db.delete(vowelMastery).where(eq(vowelMastery.userId, userId)).returning();
}

// 检查掌握度记录是否存在
export async function vowelMasteryExists(id: string) {
    const result = await db.select({ id: vowelMastery.id }).from(vowelMastery).where(eq(vowelMastery.id, id)).limit(1);
    return result.length > 0;
}

// 检查用户和元音的掌握度记录是否存在
export async function vowelMasteryExistsByUserAndVowel(userId: string, vowel: string) {
    const result = await db.select({ id: vowelMastery.id }).from(vowelMastery)
        .where(and(
            eq(vowelMastery.userId, userId),
            eq(vowelMastery.vowel, vowel)
        ))
        .limit(1);
    return result.length > 0;
}

// 获取掌握度记录总数
export async function getVowelMasteryCount() {
    const result = await db.select({ count: vowelMastery.id }).from(vowelMastery);
    return result.length;
}

// 根据用户ID获取掌握度记录数量
export async function getVowelMasteryCountByUserId(userId: string) {
    const result = await db.select({ count: vowelMastery.id }).from(vowelMastery).where(eq(vowelMastery.userId, userId));
    return result.length;
}

// 获取用户平均掌握度
export async function getAverageVowelMasteryByUserId(userId: string) {
    const result = await db.select({ avg: vowelMastery.masteryLevel }).from(vowelMastery).where(eq(vowelMastery.userId, userId));
    return result[0]?.avg || 0;
}
