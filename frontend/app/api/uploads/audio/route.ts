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

export async function POST(req: Request) {
    try {
        const form = await req.formData();
        const file = form.get('file');
        const materialId = form.get('materialId');
        if (!file || !(file instanceof Blob)) return NextResponse.json({ error: 'file is required' }, { status: 400 });
        if (!materialId || typeof materialId !== 'string') return NextResponse.json({ error: 'materialId is required' }, { status: 400 });

        const dir = resolveSourceDir(materialId);
        if (!dir) return NextResponse.json({ error: 'material not found' }, { status: 404 });

        const recordingsDir = path.join(dir, 'shadow', 'recordings');
        fs.mkdirSync(recordingsDir, { recursive: true });
        const filename = `${Date.now()}.webm`;
        const filepath = path.join(recordingsDir, filename);

        const arrayBuffer = await (file as Blob).arrayBuffer();
        fs.writeFileSync(filepath, Buffer.from(arrayBuffer));

        const relative = path.relative(process.cwd(), filepath);
        return NextResponse.json({ data: { fileUrl: `/${relative}` } });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
    }
}


