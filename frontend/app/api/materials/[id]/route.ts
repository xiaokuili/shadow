import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { db } from '@/db';
import { materials as materialsTable } from '@/db/schema';
import { eq } from 'drizzle-orm';

// material 详情（含 videoFile, transcriptFiles）
const SOURCES_DIR = path.join(process.cwd(), 'sources');
const LEGACY_DOWNLOAD_DIR = path.join(process.cwd(), 'downloads');

function resolveDir(id: string): string | null {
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
        if (!id || id.includes('..') || id.includes('/')) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });

        // Try DB first
        try {
            const rows = await db.select().from(materialsTable).where(eq(materialsTable.id, id));
            if (rows.length > 0) {
                const r = rows[0];
                const transcriptFiles = r.transcriptFiles ? JSON.parse(r.transcriptFiles) : [];
                return NextResponse.json({
                    id: r.id,
                    directory: r.directory,
                    videoFile: r.videoFile,
                    transcriptFiles,
                    transcripts: transcriptFiles.map((name: string) => ({ name, content: '' })),
                });
            }
        } catch (e) {
            // fall through to FS
        }

        const dir = resolveDir(id);
        if (!dir) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        const files = fs.readdirSync(dir);
        const videoFile = files.find((f) => !f.endsWith('.srt') && !f.endsWith('.vtt')) || null;
        const transcriptFiles = files.filter((f) => f.endsWith('.srt') || f.endsWith('.vtt'));
        const transcripts = transcriptFiles.map((name) => ({ name, content: fs.readFileSync(path.join(dir, name), 'utf-8') }));
        return NextResponse.json({
            id,
            directory: path.relative(process.cwd(), dir),
            videoFile,
            transcriptFiles,
            transcripts,
        });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
    }
}


