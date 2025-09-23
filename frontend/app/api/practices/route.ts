import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { db } from '@/db';
import { practices as practicesTable } from '@/db/schema';
import { and, eq } from 'drizzle-orm';

// practices 简化版：将现有 shadow items（按 materialId 存在文件里）映射为 practice 视图

const SOURCES_DIR = path.join(process.cwd(), 'sources');
const LEGACY_DOWNLOAD_DIR = path.join(process.cwd(), 'downloads');

function resolveDir(id: string): string | null {
    const candidates = [path.join(SOURCES_DIR, id), path.join(LEGACY_DOWNLOAD_DIR, id)];
    for (const p of candidates) {
        if (fs.existsSync(p) && fs.statSync(p).isDirectory()) return p;
    }
    return null;
}

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const materialId = searchParams.get('materialId');
        if (!materialId) return NextResponse.json({ items: [] });
        // Prefer DB
        const rows = await db.select().from(practicesTable).where(eq(practicesTable.materialId, materialId));
        if (rows.length > 0) {
            const items = rows.map((r) => ({
                id: r.id,
                materialId: r.materialId,
                sentenceIndex: r.sentenceIndex,
                readings: r.readings ? JSON.parse(r.readings) : [],
                createdAt: r.createdAt,
                updatedAt: r.updatedAt,
            }));
            return NextResponse.json({ items });
        }

        // Fallback legacy file
        const dir = resolveDir(materialId);
        if (!dir) return NextResponse.json({ items: [] });
        const itemsPath = path.join(dir, 'shadow', 'items.json');
        if (!fs.existsSync(itemsPath)) return NextResponse.json({ items: [] });
        const raw = fs.readFileSync(itemsPath, 'utf-8');
        const data = JSON.parse(raw) as { items: { cueIndex: number; attempts: { id: string; createdAt: number; audioPath?: string; notes?: string }[] }[] };
        const items = (data.items || []).map((it) => ({
            id: `${materialId}-${it.cueIndex}`,
            materialId,
            sentenceIndex: it.cueIndex,
            readings: (it.attempts || []).map(a => ({ id: a.id, createdAt: a.createdAt, audioUrl: a.audioPath, notes: a.notes })),
            createdAt: it.attempts?.[0]?.createdAt || null,
            updatedAt: it.attempts?.[it.attempts.length - 1]?.createdAt || null,
        }));
        return NextResponse.json({ items });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { materialId, sentenceIndex, notes, audioUrl } = body as { materialId: string; sentenceIndex: number; notes?: string; audioUrl?: string };
        if (!materialId || typeof sentenceIndex !== 'number') {
            return NextResponse.json({ error: 'materialId & sentenceIndex required' }, { status: 400 });
        }
        // Upsert into DB
        const id = `${materialId}-${sentenceIndex}`;
        const now = Date.now();
        const existing = await db.select().from(practicesTable).where(eq(practicesTable.id, id));
        if (existing.length === 0) {
            const readings = JSON.stringify(audioUrl ? [{ id: String(now), createdAt: now, audioUrl, notes }] : []);
            await db.insert(practicesTable).values({ id, materialId, sentenceIndex, readings, createdAt: now, updatedAt: now });
        } else {
            const prev = existing[0];
            const arr = prev.readings ? JSON.parse(prev.readings) : [];
            if (audioUrl) arr.push({ id: String(now), createdAt: now, audioUrl, notes });
            await db.update(practicesTable).set({ readings: JSON.stringify(arr), updatedAt: now }).where(eq(practicesTable.id, id));
        }
        return NextResponse.json({ success: true, id });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
    }
}


