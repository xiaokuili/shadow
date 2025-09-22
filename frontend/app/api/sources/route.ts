import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

// 列出所有素材源（sources 目录 + 兼容的 downloads 目录）
// 每个源对应一个目录：例如 youtube_1690000000000
// 返回内容包括：id、类型、时间戳、目录、视频文件名、字幕文件名列表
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
        // 约定：目录内唯一的视频文件（非 .srt/.vtt）
        const videoFile = files.find((f) => !f.endsWith('.srt') && !f.endsWith('.vtt'));
        // 可存在多条字幕
        const subtitleFiles = files.filter((f) => f.endsWith('.srt') || f.endsWith('.vtt'));

        // 从目录名中解析类型与时间戳：<type>_<timestamp>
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
        // 合并 sources 与 legacy downloads 的结果
        const combined = [...readDirItems(SOURCES_DIR), ...readDirItems(LEGACY_DOWNLOAD_DIR)];
        // 按时间戳倒序排列（没有时间戳的排在后面）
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


