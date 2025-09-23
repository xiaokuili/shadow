import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

// 单个素材源详情：返回指定 id 目录下的视频与字幕文件列表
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
        // 简单校验，避免路径穿越
        if (!id || id.includes('..') || id.includes('/')) {
            return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
        }

        const dir = resolveSourceDir(id);
        if (!dir) return NextResponse.json({ error: 'Not found' }, { status: 404 });

        const files = fs.readdirSync(dir);
        // 约定：目录内唯一的视频文件（非字幕）
        const videoFile = files.find((f) => !f.endsWith('.srt') && !f.endsWith('.vtt')) || null;
        // 字幕文件集合
        const subtitleFiles = files.filter((f) => f.endsWith('.srt') || f.endsWith('.vtt'));

        // directory 为相对项目根目录的路径，方便前端展示
        return NextResponse.json({
            id,
            directory: path.relative(process.cwd(), dir),
            videoFile,
            subtitleFiles,
        });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
    }
}


