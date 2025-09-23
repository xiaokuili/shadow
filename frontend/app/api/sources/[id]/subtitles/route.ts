import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

// 返回指定源目录下的字幕文件内容（.srt/.vtt）
// 前端可自行选择其中一条进行解析与展示
const SOURCES_DIR = path.join(process.cwd(), 'sources');
const LEGACY_DOWNLOAD_DIR = path.join(process.cwd(), 'downloads');

function resolveSourceDir(id: string): string | null {
    const candidates = [path.join(SOURCES_DIR, id), path.join(LEGACY_DOWNLOAD_DIR, id)];
    for (const p of candidates) {
        if (fs.existsSync(p) && fs.statSync(p).isDirectory()) return p;
    }
    return null;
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

        // 读取所有 srt/vtt 并把文本内容直接返回
        const files = fs.readdirSync(dir).filter((f) => f.endsWith('.srt') || f.endsWith('.vtt'));
        const contents = files.map((name) => ({ name, content: fs.readFileSync(path.join(dir, name), 'utf-8') }));

        return NextResponse.json({ files: contents });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
    }
}


