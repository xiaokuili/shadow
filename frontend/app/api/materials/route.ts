import { NextResponse } from 'next/server';
import { db } from '@/db';
import { materials as materialsTable } from '@/db/schema';




export async function GET() {
    try {
        // DB-only listing; if table not ready, fall back to empty list
        let rows: any[] = [];
        try {
            rows = await db.select().from(materialsTable);
        } catch (e) {
            console.error('materials select failed (schema not migrated yet?)', e);
            return NextResponse.json({ items: [] });
        }
        const items = rows.map((r) => ({
            id: r.id,
            type: (r.type as any) || 'unknown',
            timestamp: null,
            directory: r.directory,
            videoFile: r.videoFile || undefined,
            transcriptFiles: r.transcriptFiles ? JSON.parse(r.transcriptFiles) : [],
        }));
        return NextResponse.json({ items });
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
    }
}


