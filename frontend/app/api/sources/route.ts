import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

const SOURCES_DIR = path.join(process.cwd(), 'sources');
const LEGACY_DOWNLOAD_DIR = path.join(process.cwd(), 'downloads');

interface SourceItem {
    id: string;
    type: 'youtube' | 'bilibili' | 'unknown';
    timestamp: number | null;
    directory: string;
    videoFile?: string;
    subtitleFiles?: string[];
}

function readDirItems(root: string): SourceItem[] {
    if (!fs.existsSync(root)) return [];
    const directories = fs
        .readdirSync(root, { withFileTypes: true })
        .filter((dirent) => dirent.isDirectory())
        .map((dirent) => dirent.name);

    return directories.map((dir) => {
        const absDir = path.join(root, dir);
        const files = fs.readdirSync(absDir);
        const videoFile = files.find((f) => !f.endsWith('.srt'));
        const subtitleFiles = files.filter((f) => f.endsWith('.srt'));

        let type: SourceItem['type'] = 'unknown';
        let timestamp: number | null = null;
        const parts = dir.split('_');
        if (parts.length >= 2) {
            const maybeType = parts[0];
            if (maybeType === 'youtube' || maybeType === 'bilibili') {
                type = maybeType;
            }
            const maybeTs = Number(parts[1]);
            if (!Number.isNaN(maybeTs)) {
                timestamp = maybeTs;
            }
        }

        return {
            id: dir,
            type,
            timestamp,
            directory: path.relative(process.cwd(), absDir),
            videoFile,
            subtitleFiles,
        };
    });
}

export async function GET() {
    try {
        const combined = [...readDirItems(SOURCES_DIR), ...readDirItems(LEGACY_DOWNLOAD_DIR)];
        combined.sort((a, b) => {
            if (a.timestamp && b.timestamp) return b.timestamp - a.timestamp;
            if (a.timestamp) return -1;
            if (b.timestamp) return 1;
            return b.id.localeCompare(a.id);
        });
        return NextResponse.json({ items: combined });
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}


