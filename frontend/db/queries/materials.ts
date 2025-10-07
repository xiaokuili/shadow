import { eq, and, desc, like } from 'drizzle-orm';
import { db } from '../index';
import { materials } from '../schema';

export interface CreateMaterialData {
    id: string;
    title?: string;
    type: string;
    lang?: string;
    directory: string;
    videoFile?: string;
    transcriptFiles?: string; // JSON string
}

export interface UpdateMaterialData {
    title?: string;
    type?: string;
    lang?: string;
    directory?: string;
    videoFile?: string;
    transcriptFiles?: string; // JSON string
}

export interface MaterialFilters {
    type?: string;
    lang?: string;
    title?: string;
}

// 创建学习素材
export async function createMaterial(data: CreateMaterialData) {
    const now = Date.now();
    const newMaterial = {
        ...data,
        createdAt: now,
        updatedAt: now,
    };

    return await db.insert(materials).values(newMaterial).returning();
}

// 根据ID获取素材
export async function getMaterialById(id: string) {
    const result = await db.select().from(materials).where(eq(materials.id, id)).limit(1);
    return result[0] || null;
}

// 获取所有素材
export async function getAllMaterials(limit = 100, offset = 0) {
    return await db.select().from(materials)
        .orderBy(desc(materials.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据条件搜索素材
export async function searchMaterials(filters: MaterialFilters, limit = 100, offset = 0) {
    let query = db.select().from(materials);

    const conditions = [];
    if (filters.type) {
        conditions.push(eq(materials.type, filters.type));
    }
    if (filters.lang) {
        conditions.push(eq(materials.lang, filters.lang));
    }
    if (filters.title) {
        conditions.push(like(materials.title, `%${filters.title}%`));
    }

    if (conditions.length > 0) {
        query = query.where(and(...conditions));
    }

    return await query
        .orderBy(desc(materials.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据类型获取素材
export async function getMaterialsByType(type: string, limit = 100, offset = 0) {
    return await db.select().from(materials)
        .where(eq(materials.type, type))
        .orderBy(desc(materials.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据语言获取素材
export async function getMaterialsByLang(lang: string, limit = 100, offset = 0) {
    return await db.select().from(materials)
        .where(eq(materials.lang, lang))
        .orderBy(desc(materials.createdAt))
        .limit(limit)
        .offset(offset);
}

// 更新素材
export async function updateMaterial(id: string, data: UpdateMaterialData) {
    const updateData = {
        ...data,
        updatedAt: Date.now(),
    };

    return await db.update(materials)
        .set(updateData)
        .where(eq(materials.id, id))
        .returning();
}

// 删除素材
export async function deleteMaterial(id: string) {
    return await db.delete(materials).where(eq(materials.id, id)).returning();
}

// 批量删除素材
export async function deleteMaterials(ids: string[]) {
    return await db.delete(materials).where(eq(materials.id, ids[0])).returning();
}

// 检查素材是否存在
export async function materialExists(id: string) {
    const result = await db.select({ id: materials.id }).from(materials).where(eq(materials.id, id)).limit(1);
    return result.length > 0;
}

// 获取素材总数
export async function getMaterialCount() {
    const result = await db.select({ count: materials.id }).from(materials);
    return result.length;
}

// 根据类型获取素材数量
export async function getMaterialCountByType(type: string) {
    const result = await db.select({ count: materials.id }).from(materials).where(eq(materials.type, type));
    return result.length;
}
