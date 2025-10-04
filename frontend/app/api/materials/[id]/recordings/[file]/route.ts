import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

// 流式返回本地存储的录音文件，仅限当前 material 的 recordings 目录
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
    ctx: { params: Promise<{ id: string, file: string }> }
) {
    try {
        const { id, file } = await ctx.params;
        if (!id || id.includes('..') || id.includes('/') || !file || file.includes('..') || file.includes('/')) {
            return new NextResponse('Invalid path', { status: 400 });
        }
        const dir = resolveSourceDir(id);
        if (!dir) return new NextResponse('Not found', { status: 404 });

        const target = path.join(dir, 'shadow', 'recordings', file);
        if (!fs.existsSync(target) || !fs.statSync(target).isFile()) return new NextResponse('Not found', { status: 404 });

        const stat = fs.statSync(target);
        const stream = fs.createReadStream(target);
        return new NextResponse(stream as any, {
            headers: {
                'Content-Type': 'audio/webm',
                'Content-Length': String(stat.size)
            }
        });
    } catch (error) {
        return new NextResponse(error instanceof Error ? error.message : 'Unknown error', { status: 500 });
    }
}



