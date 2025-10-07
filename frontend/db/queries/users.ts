import { eq, and, desc } from 'drizzle-orm';
import { db } from '../index';
import { users } from '../schema';

export interface CreateUserData {
    id: string;
    name?: string;
    email?: string;
    avatar?: string;
}

export interface UpdateUserData {
    name?: string;
    email?: string;
    avatar?: string;
}

export interface UserFilters {
    email?: string;
    name?: string;
}

// 创建用户
export async function createUser(data: CreateUserData) {
    const now = Date.now();
    const newUser = {
        ...data,
        createdAt: now,
        updatedAt: now,
    };

    return await db.insert(users).values(newUser).returning();
}

// 根据ID获取用户
export async function getUserById(id: string) {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0] || null;
}

// 根据邮箱获取用户
export async function getUserByEmail(email: string) {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0] || null;
}

// 获取所有用户
export async function getAllUsers(limit = 100, offset = 0) {
    return await db.select().from(users)
        .orderBy(desc(users.createdAt))
        .limit(limit)
        .offset(offset);
}

// 根据条件搜索用户
export async function searchUsers(filters: UserFilters, limit = 100, offset = 0) {
    const conditions = [];
    if (filters.email) {
        conditions.push(eq(users.email, filters.email));
    }
    if (filters.name) {
        conditions.push(eq(users.name, filters.name));
    }

    if (conditions.length > 0) {
        return await db.select().from(users)
            .where(and(...conditions))
            .orderBy(desc(users.createdAt))
            .limit(limit)
            .offset(offset);
    } else {
        return await db.select().from(users)
            .orderBy(desc(users.createdAt))
            .limit(limit)
            .offset(offset);
    }
}

// 更新用户
export async function updateUser(id: string, data: UpdateUserData) {
    const updateData = {
        ...data,
        updatedAt: Date.now(),
    };

    return await db.update(users)
        .set(updateData)
        .where(eq(users.id, id))
        .returning();
}

// 删除用户
export async function deleteUser(id: string) {
    return await db.delete(users).where(eq(users.id, id)).returning();
}

// 批量删除用户
export async function deleteUsers(ids: string[]) {
    if (ids.length === 0) return [];
    return await db.delete(users).where(eq(users.id, ids[0])).returning();
}

// 检查用户是否存在
export async function userExists(id: string) {
    const result = await db.select({ id: users.id }).from(users).where(eq(users.id, id)).limit(1);
    return result.length > 0;
}

// 获取用户总数
export async function getUserCount() {
    const result = await db.select({ count: users.id }).from(users);
    return result.length;
}
