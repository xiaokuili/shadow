import { eq, and, desc } from 'drizzle-orm';
import { db } from '../index';
import { practices } from '../schema';

export interface CreatePracticeData {
    id: string;
    materialId: string;
    sentenceIndex: number;
    readings?: string; // JSON string
}

export interface UpdatePracticeData {
    materialId?: string;
    sentenceIndex?: number;
    readings?: string; // JSON string
}

export interface PracticeFilters {
    materialId?: string;
    sentenceIndex?: number;
}

// 创建练习对象
export async function createPractice(data: CreatePracticeData) {
    const now = Date.now();
    const newPractice = {
        ...data,
        createdAt: now,
        updatedAt: now,
    };

    return await db.insert(practices).values(newPractice).returning();
}

// 根据ID获取练习
export async function getPracticeById(id: string) {
    const result = await db.select().from(practices).where(eq(practices.id, id)).limit(1);
    return result[0] || null;
}

// 获取所有练习
export async function getAllPractices(limit = 100, offset = 0) {
    return await db.select().from(practices)
        .orderBy(desc(practices.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据条件搜索练习
export async function searchPractices(filters: PracticeFilters, limit = 100, offset = 0) {
    let query = db.select().from(practices);

    const conditions = [];
    if (filters.materialId) {
        conditions.push(eq(practices.materialId, filters.materialId));
    }
    if (filters.sentenceIndex !== undefined) {
        conditions.push(eq(practices.sentenceIndex, filters.sentenceIndex));
    }

    if (conditions.length > 0) {
        query = query.where(and(...conditions));
    }

    return await query
        .orderBy(desc(practices.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据素材ID获取练习
export async function getPracticesByMaterialId(materialId: string, limit = 100, offset = 0) {
    return await db.select().from(practices)
        .where(eq(practices.materialId, materialId))
        .orderBy(practices.sentenceIndex)
        .limit(limit)
        .offset(offset);
}

// 根据素材ID和句子索引获取练习
export async function getPracticeByMaterialAndIndex(materialId: string, sentenceIndex: number) {
    const result = await db.select().from(practices)
        .where(and(
            eq(practices.materialId, materialId),
            eq(practices.sentenceIndex, sentenceIndex)
        ))
        .limit(1);
    return result[0] || null;
}

// 更新练习
export async function updatePractice(id: string, data: UpdatePracticeData) {
    const updateData = {
        ...data,
        updatedAt: Date.now(),
    };

    return await db.update(practices)
        .set(updateData)
        .where(eq(practices.id, id))
        .returning();
}

// 删除练习
export async function deletePractice(id: string) {
    return await db.delete(practices).where(eq(practices.id, id)).returning();
}

// 批量删除练习
export async function deletePractices(ids: string[]) {
    return await db.delete(practices).where(eq(practices.id, ids[0])).returning();
}

// 根据素材ID删除所有练习
export async function deletePracticesByMaterialId(materialId: string) {
    return await db.delete(practices).where(eq(practices.materialId, materialId)).returning();
}

// 检查练习是否存在
export async function practiceExists(id: string) {
    const result = await db.select({ id: practices.id }).from(practices).where(eq(practices.id, id)).limit(1);
    return result.length > 0;
}

// 获取练习总数
export async function getPracticeCount() {
    const result = await db.select({ count: practices.id }).from(practices);
    return result.length;
}

// 根据素材ID获取练习数量
export async function getPracticeCountByMaterialId(materialId: string) {
    const result = await db.select({ count: practices.id }).from(practices).where(eq(practices.materialId, materialId));
    return result.length;
}
