import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

// 管理某个素材 source 的 shadow 练习条目（每句的跟读记录）
// 数据保存在 sources/<id>/shadow/items.json

const SOURCES_DIR = path.join(process.cwd(), 'sources');
const LEGACY_DOWNLOAD_DIR = path.join(process.cwd(), 'downloads');

function resolveSourceDir(id: string): string | null {
    const candidates = [path.join(SOURCES_DIR, id), path.join(LEGACY_DOWNLOAD_DIR, id)];
    for (const p of candidates) {
        if (fs.existsSync(p) && fs.statSync(p).isDirectory()) return p;
    }
    return null;
}

function ensureShadowDir(dir: string) {
    const shadowDir = path.join(dir, 'shadow');
    if (!fs.existsSync(shadowDir)) fs.mkdirSync(shadowDir, { recursive: true });
    return shadowDir;
}

interface ShadowAttempt {
    id: string;
    createdAt: number;
    audioPath?: string; // 相对项目根目录
    notes?: string;
}

interface ShadowItem {
    cueIndex: number;
    attempts: ShadowAttempt[];
}

interface ShadowItemsFile {
    items: ShadowItem[];
}

export async function GET(
    _req: Request,
    ctx: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await ctx.params;
        if (!id || id.includes('..') || id.includes('/')) {
            return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
        }
        const dir = resolveSourceDir(id);
        if (!dir) return NextResponse.json({ error: 'Not found' }, { status: 404 });

        const shadowDir = ensureShadowDir(dir);
        const itemsPath = path.join(shadowDir, 'items.json');
        if (!fs.existsSync(itemsPath)) {
            return NextResponse.json({ items: [] });
        }
        const raw = fs.readFileSync(itemsPath, 'utf-8');
        const data = JSON.parse(raw) as ShadowItemsFile;
        return NextResponse.json(data);
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
    }
}

export async function POST(
    req: Request,
    ctx: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await ctx.params;
        if (!id || id.includes('..') || id.includes('/')) {
            return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
        }
        const dir = resolveSourceDir(id);
        if (!dir) return NextResponse.json({ error: 'Not found' }, { status: 404 });

        const body = await req.json();
        const { cueIndex, attempt } = body as { cueIndex: number; attempt?: Partial<ShadowAttempt> };
        if (typeof cueIndex !== 'number' || cueIndex < 0) {
            return NextResponse.json({ error: 'Invalid cueIndex' }, { status: 400 });
        }

        const shadowDir = ensureShadowDir(dir);
        const itemsPath = path.join(shadowDir, 'items.json');
        let data: ShadowItemsFile = { items: [] };
        if (fs.existsSync(itemsPath)) {
            try {
                data = JSON.parse(fs.readFileSync(itemsPath, 'utf-8')) as ShadowItemsFile;
            } catch {
                data = { items: [] };
            }
        }

        let item = data.items.find((i) => i.cueIndex === cueIndex);
        if (!item) {
            item = { cueIndex, attempts: [] };
            data.items.push(item);
        }
        const newAttempt: ShadowAttempt = {
            id: `${Date.now()}`,
            createdAt: Date.now(),
            audioPath: attempt?.audioPath,
            notes: attempt?.notes,
        };
        item.attempts.push(newAttempt);

        fs.writeFileSync(itemsPath, JSON.stringify(data, null, 2), 'utf-8');
        return NextResponse.json({ success: true, item });
    } catch (error) {
        return NextResponse.json({ success: false, error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
    }
}


