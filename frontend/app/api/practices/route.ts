import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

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
        const dir = resolveDir(materialId);
        if (!dir) return NextResponse.json({ items: [] });
        const itemsPath = path.join(dir, 'shadow', 'items.json');
        if (!fs.existsSync(itemsPath)) return NextResponse.json({ items: [] });
        const raw = fs.readFileSync(itemsPath, 'utf-8');
        const data = JSON.parse(raw) as { items: { cueIndex: number; attempts: { id: string; createdAt: number; audioPath?: string; notes?: string }[] }[] };
        const items = (data.items || []).map((it, idx) => ({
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
        const dir = resolveDir(materialId);
        if (!dir) return NextResponse.json({ error: 'material not found' }, { status: 404 });
        const shadowDir = path.join(dir, 'shadow');
        fs.mkdirSync(shadowDir, { recursive: true });
        const itemsPath = path.join(shadowDir, 'items.json');
        let data: { items: { cueIndex: number; attempts: { id: string; createdAt: number; audioPath?: string; notes?: string }[] }[] } = { items: [] };
        if (fs.existsSync(itemsPath)) {
            try { data = JSON.parse(fs.readFileSync(itemsPath, 'utf-8')); } catch { data = { items: [] }; }
        }
        let item = data.items.find(i => i.cueIndex === sentenceIndex);
        if (!item) { item = { cueIndex: sentenceIndex, attempts: [] }; data.items.push(item); }
        item.attempts.push({ id: `${Date.now()}`, createdAt: Date.now(), audioPath: audioUrl, notes });
        fs.writeFileSync(itemsPath, JSON.stringify(data, null, 2), 'utf-8');
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
    }
}


