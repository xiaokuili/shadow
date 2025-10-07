import { eq, desc, gte, lte } from 'drizzle-orm';
import { db } from '../index';
import { userProgress } from '../schema';

export interface CreateUserProgressData {
    userId: string;
    currentStreak?: number;
    longestStreak?: number;
    achievements?: string; // JSON string
    weakPoints?: string; // JSON string
    trainingGoals?: string; // JSON string
    preferences?: string; // JSON string
}

export interface UpdateUserProgressData {
    currentStreak?: number;
    longestStreak?: number;
    achievements?: string; // JSON string
    weakPoints?: string; // JSON string
    trainingGoals?: string; // JSON string
    preferences?: string; // JSON string
}

export interface UserProgressFilters {
    minCurrentStreak?: number;
    maxCurrentStreak?: number;
    minLongestStreak?: number;
    maxLongestStreak?: number;
}

// 创建用户进度记录
export async function createUserProgress(data: CreateUserProgressData) {
    const now = Date.now();
    const newProgress = {
        ...data,
        currentStreak: data.currentStreak || 0,
        longestStreak: data.longestStreak || 0,
        createdAt: now,
        updatedAt: now,
    };

    return await db.insert(userProgress).values(newProgress).returning();
}

// 根据用户ID获取进度记录
export async function getUserProgressByUserId(userId: string) {
    const result = await db.select().from(userProgress).where(eq(userProgress.userId, userId)).limit(1);
    return result[0] || null;
}

// 获取所有用户进度记录
export async function getAllUserProgress(limit = 100, offset = 0) {
    return await db.select().from(userProgress)
        .orderBy(desc(userProgress.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据条件搜索用户进度记录
export async function searchUserProgress(filters: UserProgressFilters, limit = 100, offset = 0) {
    let query = db.select().from(userProgress);

    const conditions = [];
    if (filters.minCurrentStreak !== undefined) {
        conditions.push(gte(userProgress.currentStreak, filters.minCurrentStreak));
    }
    if (filters.maxCurrentStreak !== undefined) {
        conditions.push(lte(userProgress.currentStreak, filters.maxCurrentStreak));
    }
    if (filters.minLongestStreak !== undefined) {
        conditions.push(gte(userProgress.longestStreak, filters.minLongestStreak));
    }
    if (filters.maxLongestStreak !== undefined) {
        conditions.push(lte(userProgress.longestStreak, filters.maxLongestStreak));
    }

    if (conditions.length > 0) {
        query = query.where(conditions[0]);
    }

    return await query
        .orderBy(desc(userProgress.longestStreak))
        .limit(limit)
        .offset(offset);
}

// 获取连续训练天数最高的用户
export async function getTopStreakUsers(limit = 10) {
    return await db.select().from(userProgress)
        .orderBy(desc(userProgress.longestStreak))
        .limit(limit);
}

// 获取当前连续训练天数最高的用户
export async function getTopCurrentStreakUsers(limit = 10) {
    return await db.select().from(userProgress)
        .orderBy(desc(userProgress.currentStreak))
        .limit(limit);
}

// 更新用户进度记录
export async function updateUserProgress(userId: string, data: UpdateUserProgressData) {
    const updateData = {
        ...data,
        updatedAt: Date.now(),
    };

    return await db.update(userProgress)
        .set(updateData)
        .where(eq(userProgress.userId, userId))
        .returning();
}

// 更新用户连续训练天数
export async function updateUserStreak(userId: string, currentStreak: number, longestStreak?: number) {
    const updateData: any = {
        currentStreak,
        updatedAt: Date.now(),
    };

    if (longestStreak !== undefined) {
        updateData.longestStreak = longestStreak;
    }

    return await db.update(userProgress)
        .set(updateData)
        .where(eq(userProgress.userId, userId))
        .returning();
}

// 增加用户连续训练天数
export async function incrementUserStreak(userId: string) {
    const progress = await getUserProgressByUserId(userId);
    if (!progress) {
        return null;
    }

    const newCurrentStreak = progress.currentStreak + 1;
    const newLongestStreak = Math.max(progress.longestStreak, newCurrentStreak);

    return await updateUserStreak(userId, newCurrentStreak, newLongestStreak);
}

// 重置用户连续训练天数
export async function resetUserStreak(userId: string) {
    return await updateUserStreak(userId, 0);
}

// 更新用户成就
export async function updateUserAchievements(userId: string, achievements: string) {
    return await updateUserProgress(userId, { achievements });
}

// 更新用户薄弱点
export async function updateUserWeakPoints(userId: string, weakPoints: string) {
    return await updateUserProgress(userId, { weakPoints });
}

// 更新用户训练目标
export async function updateUserTrainingGoals(userId: string, trainingGoals: string) {
    return await updateUserProgress(userId, { trainingGoals });
}

// 更新用户偏好设置
export async function updateUserPreferences(userId: string, preferences: string) {
    return await updateUserProgress(userId, { preferences });
}

// 删除用户进度记录
export async function deleteUserProgress(userId: string) {
    return await db.delete(userProgress).where(eq(userProgress.userId, userId)).returning();
}

// 批量删除用户进度记录
export async function deleteUserProgressRecords(userIds: string[]) {
    return await db.delete(userProgress).where(eq(userProgress.userId, userIds[0])).returning();
}

// 检查用户进度记录是否存在
export async function userProgressExists(userId: string) {
    const result = await db.select({ userId: userProgress.userId }).from(userProgress).where(eq(userProgress.userId, userId)).limit(1);
    return result.length > 0;
}

// 获取用户进度记录总数
export async function getUserProgressCount() {
    const result = await db.select({ count: userProgress.userId }).from(userProgress);
    return result.length;
}

// 获取平均连续训练天数
export async function getAverageStreak() {
    const result = await db.select({ avg: userProgress.longestStreak }).from(userProgress);
    return result[0]?.avg || 0;
}

// 获取平均当前连续训练天数
export async function getAverageCurrentStreak() {
    const result = await db.select({ avg: userProgress.currentStreak }).from(userProgress);
    return result[0]?.avg || 0;
}

// 获取有连续训练记录的用户数量
export async function getActiveUserCount() {
    const result = await db.select({ count: userProgress.userId }).from(userProgress).where(gte(userProgress.currentStreak, 1));
    return result.length;
}
