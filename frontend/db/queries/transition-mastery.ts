import { eq, and, desc, gte, lte } from 'drizzle-orm';
import { db } from '../index';
import { transitionMastery } from '../schema';

export interface CreateTransitionMasteryData {
    id: string;
    userId: string;
    patternId: string;
    masteryLevel: number;
    totalSessions?: number;
    successfulSessions?: number;
    averageSmoothness?: number;
    bestSmoothness?: number;
    averageSpeed?: number;
    lastTrainingAt?: number;
}

export interface UpdateTransitionMasteryData {
    masteryLevel?: number;
    totalSessions?: number;
    successfulSessions?: number;
    averageSmoothness?: number;
    bestSmoothness?: number;
    averageSpeed?: number;
    lastTrainingAt?: number;
}

export interface TransitionMasteryFilters {
    userId?: string;
    patternId?: string;
    minMasteryLevel?: number;
    maxMasteryLevel?: number;
    minTotalSessions?: number;
    maxTotalSessions?: number;
}

// 创建转场模式掌握度记录
export async function createTransitionMastery(data: CreateTransitionMasteryData) {
    const now = Date.now();
    const newMastery = {
        ...data,
        totalSessions: data.totalSessions || 0,
        successfulSessions: data.successfulSessions || 0,
        averageSmoothness: data.averageSmoothness || 0,
        bestSmoothness: data.bestSmoothness || 0,
        averageSpeed: data.averageSpeed || 0,
        createdAt: now,
        updatedAt: now,
    };

    return await db.insert(transitionMastery).values(newMastery).returning();
}

// 根据ID获取掌握度记录
export async function getTransitionMasteryById(id: string) {
    const result = await db.select().from(transitionMastery).where(eq(transitionMastery.id, id)).limit(1);
    return result[0] || null;
}

// 根据用户ID和模式ID获取掌握度记录
export async function getTransitionMasteryByUserAndPattern(userId: string, patternId: string) {
    const result = await db.select().from(transitionMastery)
        .where(and(
            eq(transitionMastery.userId, userId),
            eq(transitionMastery.patternId, patternId)
        ))
        .limit(1);
    return result[0] || null;
}

// 获取所有掌握度记录
export async function getAllTransitionMastery(limit = 100, offset = 0) {
    return await db.select().from(transitionMastery)
        .orderBy(desc(transitionMastery.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据条件搜索掌握度记录
export async function searchTransitionMastery(filters: TransitionMasteryFilters, limit = 100, offset = 0) {
    let query = db.select().from(transitionMastery);

    const conditions = [];
    if (filters.userId) {
        conditions.push(eq(transitionMastery.userId, filters.userId));
    }
    if (filters.patternId) {
        conditions.push(eq(transitionMastery.patternId, filters.patternId));
    }
    if (filters.minMasteryLevel !== undefined) {
        conditions.push(gte(transitionMastery.masteryLevel, filters.minMasteryLevel));
    }
    if (filters.maxMasteryLevel !== undefined) {
        conditions.push(lte(transitionMastery.masteryLevel, filters.maxMasteryLevel));
    }
    if (filters.minTotalSessions !== undefined) {
        conditions.push(gte(transitionMastery.totalSessions, filters.minTotalSessions));
    }
    if (filters.maxTotalSessions !== undefined) {
        conditions.push(lte(transitionMastery.totalSessions, filters.maxTotalSessions));
    }

    if (conditions.length > 0) {
        query = query.where(and(...conditions));
    }

    return await query
        .orderBy(desc(transitionMastery.masteryLevel))
        .limit(limit)
        .offset(offset);
}

// 根据用户ID获取掌握度记录
export async function getTransitionMasteryByUserId(userId: string, limit = 100, offset = 0) {
    return await db.select().from(transitionMastery)
        .where(eq(transitionMastery.userId, userId))
        .orderBy(desc(transitionMastery.masteryLevel))
        .limit(limit)
        .offset(offset);
}

// 获取用户掌握度最高的转场模式
export async function getTopTransitionMasteryByUserId(userId: string, limit = 10) {
    return await db.select().from(transitionMastery)
        .where(eq(transitionMastery.userId, userId))
        .orderBy(desc(transitionMastery.masteryLevel))
        .limit(limit);
}

// 获取用户掌握度最低的转场模式
export async function getBottomTransitionMasteryByUserId(userId: string, limit = 10) {
    return await db.select().from(transitionMastery)
        .where(eq(transitionMastery.userId, userId))
        .orderBy(transitionMastery.masteryLevel)
        .limit(limit);
}

// 获取用户需要重点练习的转场模式（掌握度低于阈值）
export async function getWeakTransitionMasteryByUserId(userId: string, threshold = 70, limit = 20) {
    return await db.select().from(transitionMastery)
        .where(and(
            eq(transitionMastery.userId, userId),
            lte(transitionMastery.masteryLevel, threshold)
        ))
        .orderBy(transitionMastery.masteryLevel)
        .limit(limit);
}

// 获取用户平滑度最高的转场模式
export async function getTopSmoothnessTransitionMasteryByUserId(userId: string, limit = 10) {
    return await db.select().from(transitionMastery)
        .where(eq(transitionMastery.userId, userId))
        .orderBy(desc(transitionMastery.bestSmoothness))
        .limit(limit);
}

// 更新掌握度记录
export async function updateTransitionMastery(id: string, data: UpdateTransitionMasteryData) {
    const updateData = {
        ...data,
        updatedAt: Date.now(),
    };

    return await db.update(transitionMastery)
        .set(updateData)
        .where(eq(transitionMastery.id, id))
        .returning();
}

// 根据用户ID和模式ID更新掌握度记录
export async function updateTransitionMasteryByUserAndPattern(userId: string, patternId: string, data: UpdateTransitionMasteryData) {
    const updateData = {
        ...data,
        updatedAt: Date.now(),
    };

    return await db.update(transitionMastery)
        .set(updateData)
        .where(and(
            eq(transitionMastery.userId, userId),
            eq(transitionMastery.patternId, patternId)
        ))
        .returning();
}

// 删除掌握度记录
export async function deleteTransitionMastery(id: string) {
    return await db.delete(transitionMastery).where(eq(transitionMastery.id, id)).returning();
}

// 批量删除掌握度记录
export async function deleteTransitionMasteryRecords(ids: string[]) {
    return await db.delete(transitionMastery).where(eq(transitionMastery.id, ids[0])).returning();
}

// 根据用户ID删除所有掌握度记录
export async function deleteTransitionMasteryByUserId(userId: string) {
    return await db.delete(transitionMastery).where(eq(transitionMastery.userId, userId)).returning();
}

// 检查掌握度记录是否存在
export async function transitionMasteryExists(id: string) {
    const result = await db.select({ id: transitionMastery.id }).from(transitionMastery).where(eq(transitionMastery.id, id)).limit(1);
    return result.length > 0;
}

// 检查用户和模式的掌握度记录是否存在
export async function transitionMasteryExistsByUserAndPattern(userId: string, patternId: string) {
    const result = await db.select({ id: transitionMastery.id }).from(transitionMastery)
        .where(and(
            eq(transitionMastery.userId, userId),
            eq(transitionMastery.patternId, patternId)
        ))
        .limit(1);
    return result.length > 0;
}

// 获取掌握度记录总数
export async function getTransitionMasteryCount() {
    const result = await db.select({ count: transitionMastery.id }).from(transitionMastery);
    return result.length;
}

// 根据用户ID获取掌握度记录数量
export async function getTransitionMasteryCountByUserId(userId: string) {
    const result = await db.select({ count: transitionMastery.id }).from(transitionMastery).where(eq(transitionMastery.userId, userId));
    return result.length;
}

// 获取用户平均掌握度
export async function getAverageTransitionMasteryByUserId(userId: string) {
    const result = await db.select({ avg: transitionMastery.masteryLevel }).from(transitionMastery).where(eq(transitionMastery.userId, userId));
    return result[0]?.avg || 0;
}

// 获取用户平均平滑度
export async function getAverageSmoothnessByUserId(userId: string) {
    const result = await db.select({ avg: transitionMastery.averageSmoothness }).from(transitionMastery).where(eq(transitionMastery.userId, userId));
    return result[0]?.avg || 0;
}
