import { eq, desc, gte, lte } from 'drizzle-orm';
import { db } from '../index';
import { audioAnalysisCache } from '../schema';

export interface CreateAudioAnalysisCacheData {
    id: string;
    audioHash: string;
    analysisResult: string; // JSON string
    processingTime?: number;
    expiresAt: number;
}

export interface UpdateAudioAnalysisCacheData {
    analysisResult?: string; // JSON string
    processingTime?: number;
    expiresAt?: number;
}

export interface AudioAnalysisCacheFilters {
    minProcessingTime?: number;
    maxProcessingTime?: number;
    expired?: boolean;
}

// 创建音频分析缓存记录
export async function createAudioAnalysisCache(data: CreateAudioAnalysisCacheData) {
    const now = Date.now();
    const newCache = {
        ...data,
        createdAt: now,
    };

    return await db.insert(audioAnalysisCache).values(newCache).returning();
}

// 根据ID获取缓存记录
export async function getAudioAnalysisCacheById(id: string) {
    const result = await db.select().from(audioAnalysisCache).where(eq(audioAnalysisCache.id, id)).limit(1);
    return result[0] || null;
}

// 根据音频哈希获取缓存记录
export async function getAudioAnalysisCacheByHash(audioHash: string) {
    const result = await db.select().from(audioAnalysisCache).where(eq(audioAnalysisCache.audioHash, audioHash)).limit(1);
    return result[0] || null;
}

// 获取所有缓存记录
export async function getAllAudioAnalysisCache(limit = 100, offset = 0) {
    return await db.select().from(audioAnalysisCache)
        .orderBy(desc(audioAnalysisCache.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据条件搜索缓存记录
export async function searchAudioAnalysisCache(filters: AudioAnalysisCacheFilters, limit = 100, offset = 0) {
    let query = db.select().from(audioAnalysisCache);

    const conditions = [];
    if (filters.minProcessingTime !== undefined) {
        conditions.push(gte(audioAnalysisCache.processingTime, filters.minProcessingTime));
    }
    if (filters.maxProcessingTime !== undefined) {
        conditions.push(lte(audioAnalysisCache.processingTime, filters.maxProcessingTime));
    }
    if (filters.expired !== undefined) {
        const now = Date.now();
        if (filters.expired) {
            conditions.push(lte(audioAnalysisCache.expiresAt, now));
        } else {
            conditions.push(gte(audioAnalysisCache.expiresAt, now));
        }
    }

    if (conditions.length > 0) {
        query = query.where(conditions[0]);
    }

    return await query
        .orderBy(desc(audioAnalysisCache.createdAt))
        .limit(limit)
        .offset(offset);
}

// 获取有效的缓存记录（未过期）
export async function getValidAudioAnalysisCache(limit = 100, offset = 0) {
    const now = Date.now();
    return await db.select().from(audioAnalysisCache)
        .where(gte(audioAnalysisCache.expiresAt, now))
        .orderBy(desc(audioAnalysisCache.createdAt))
        .limit(limit)
        .offset(offset);
}

// 获取过期的缓存记录
export async function getExpiredAudioAnalysisCache(limit = 100, offset = 0) {
    const now = Date.now();
    return await db.select().from(audioAnalysisCache)
        .where(lte(audioAnalysisCache.expiresAt, now))
        .orderBy(desc(audioAnalysisCache.createdAt))
        .limit(limit)
        .offset(offset);
}

// 获取处理时间最长的缓存记录
export async function getSlowestAudioAnalysisCache(limit = 10) {
    return await db.select().from(audioAnalysisCache)
        .orderBy(desc(audioAnalysisCache.processingTime))
        .limit(limit);
}

// 获取处理时间最短的缓存记录
export async function getFastestAudioAnalysisCache(limit = 10) {
    return await db.select().from(audioAnalysisCache)
        .orderBy(audioAnalysisCache.processingTime)
        .limit(limit);
}

// 更新缓存记录
export async function updateAudioAnalysisCache(id: string, data: UpdateAudioAnalysisCacheData) {
    return await db.update(audioAnalysisCache)
        .set(data)
        .where(eq(audioAnalysisCache.id, id))
        .returning();
}

// 根据音频哈希更新缓存记录
export async function updateAudioAnalysisCacheByHash(audioHash: string, data: UpdateAudioAnalysisCacheData) {
    return await db.update(audioAnalysisCache)
        .set(data)
        .where(eq(audioAnalysisCache.audioHash, audioHash))
        .returning();
}

// 延长缓存过期时间
export async function extendAudioAnalysisCacheExpiry(id: string, newExpiresAt: number) {
    return await updateAudioAnalysisCache(id, { expiresAt: newExpiresAt });
}

// 根据音频哈希延长缓存过期时间
export async function extendAudioAnalysisCacheExpiryByHash(audioHash: string, newExpiresAt: number) {
    return await updateAudioAnalysisCacheByHash(audioHash, { expiresAt: newExpiresAt });
}

// 删除缓存记录
export async function deleteAudioAnalysisCache(id: string) {
    return await db.delete(audioAnalysisCache).where(eq(audioAnalysisCache.id, id)).returning();
}

// 根据音频哈希删除缓存记录
export async function deleteAudioAnalysisCacheByHash(audioHash: string) {
    return await db.delete(audioAnalysisCache).where(eq(audioAnalysisCache.audioHash, audioHash)).returning();
}

// 批量删除缓存记录
export async function deleteAudioAnalysisCacheRecords(ids: string[]) {
    return await db.delete(audioAnalysisCache).where(eq(audioAnalysisCache.id, ids[0])).returning();
}

// 删除所有过期的缓存记录
export async function deleteExpiredAudioAnalysisCache() {
    const now = Date.now();
    return await db.delete(audioAnalysisCache).where(lte(audioAnalysisCache.expiresAt, now)).returning();
}

// 检查缓存记录是否存在
export async function audioAnalysisCacheExists(id: string) {
    const result = await db.select({ id: audioAnalysisCache.id }).from(audioAnalysisCache).where(eq(audioAnalysisCache.id, id)).limit(1);
    return result.length > 0;
}

// 检查音频哈希的缓存记录是否存在
export async function audioAnalysisCacheExistsByHash(audioHash: string) {
    const result = await db.select({ id: audioAnalysisCache.id }).from(audioAnalysisCache).where(eq(audioAnalysisCache.audioHash, audioHash)).limit(1);
    return result.length > 0;
}

// 检查缓存是否有效（未过期）
export async function isAudioAnalysisCacheValid(audioHash: string) {
    const cache = await getAudioAnalysisCacheByHash(audioHash);
    if (!cache) {
        return false;
    }

    const now = Date.now();
    return cache.expiresAt > now;
}

// 获取缓存记录总数
export async function getAudioAnalysisCacheCount() {
    const result = await db.select({ count: audioAnalysisCache.id }).from(audioAnalysisCache);
    return result.length;
}

// 获取有效缓存记录数量
export async function getValidAudioAnalysisCacheCount() {
    const now = Date.now();
    const result = await db.select({ count: audioAnalysisCache.id }).from(audioAnalysisCache).where(gte(audioAnalysisCache.expiresAt, now));
    return result.length;
}

// 获取过期缓存记录数量
export async function getExpiredAudioAnalysisCacheCount() {
    const now = Date.now();
    const result = await db.select({ count: audioAnalysisCache.id }).from(audioAnalysisCache).where(lte(audioAnalysisCache.expiresAt, now));
    return result.length;
}

// 获取平均处理时间
export async function getAverageProcessingTime() {
    const result = await db.select({ avg: audioAnalysisCache.processingTime }).from(audioAnalysisCache);
    return result[0]?.avg || 0;
}

// 清理过期缓存（删除过期记录）
export async function cleanupExpiredAudioAnalysisCache() {
    return await deleteExpiredAudioAnalysisCache();
}
