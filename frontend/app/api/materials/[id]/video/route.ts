import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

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
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;
        if (!id || id.includes('..') || id.includes('/')) return new NextResponse('Invalid id', { status: 400 });

        const dir = resolveSourceDir(id);
        if (!dir) return new NextResponse('Not found', { status: 404 });

        const files = fs.readdirSync(dir);
        const videoFile = files.find((f) => !f.endsWith('.srt') && !f.endsWith('.vtt'));
        if (!videoFile) return new NextResponse('Video not found', { status: 404 });

        const filePath = path.join(dir, videoFile);
        const stat = fs.statSync(filePath);
        const range = req.headers.get('range');

        if (range) {
            const parts = range.replace(/bytes=/, '').split('-');
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
            const chunkSize = end - start + 1;
            const file = fs.createReadStream(filePath, { start, end });
            const headers = new Headers({
                'Content-Range': `bytes ${start}-${end}/${stat.size}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': String(chunkSize),
                'Content-Type': 'video/webm',
            });
            return new NextResponse(file as any, { status: 206, headers });
        }

        const file = fs.createReadStream(filePath);
        const headers = new Headers({
            'Content-Length': String(stat.size),
            'Content-Type': 'video/webm',
        });
        return new NextResponse(file as any, { headers });
    } catch (error) {
        return new NextResponse(error instanceof Error ? error.message : 'Unknown error', { status: 500 });
    }
}


