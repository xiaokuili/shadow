import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

// 上传跟读录音：保存到 sources/<id>/shadow/recordings/<timestamp>.webm
// 返回相对路径，供 items 接口记录

const SOURCES_DIR = path.join(process.cwd(), 'sources');
const LEGACY_DOWNLOAD_DIR = path.join(process.cwd(), 'downloads');

function resolveSourceDir(id: string): string | null {
    const candidates = [path.join(SOURCES_DIR, id), path.join(LEGACY_DOWNLOAD_DIR, id)];
    for (const p of candidates) {
        if (fs.existsSync(p) && fs.statSync(p).isDirectory()) return p;
    }
    return null;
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

        const form = await req.formData();
        const file = form.get('file');
        if (!file || !(file instanceof Blob)) {
            return NextResponse.json({ error: 'file is required' }, { status: 400 });
        }

        const recordingsDir = path.join(dir, 'shadow', 'recordings');
        fs.mkdirSync(recordingsDir, { recursive: true });
        const filename = `${Date.now()}.webm`;
        const filepath = path.join(recordingsDir, filename);

        const arrayBuffer = await file.arrayBuffer();
        fs.writeFileSync(filepath, Buffer.from(arrayBuffer));

        const relative = path.relative(process.cwd(), filepath);
        return NextResponse.json({ success: true, file: relative });
    } catch (error) {
        return NextResponse.json({ success: false, error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
    }
}


