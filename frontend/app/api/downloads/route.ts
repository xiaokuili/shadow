import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';
import { db } from '@/db';
import { materials as materialsTable } from '@/db/schema';

const execAsync = promisify(exec);

// 通过 SSE 推送下载进度给前端（/api/downloads 的 GET）
const progressClients = new Set<(data: string) => void>();

export function sendProgressToClients(data: string) {
    for (const client of progressClients) {
        client(`data: ${data}\n\n`);
    }
}

// 建立 SSE 连接，持续推送下载进度
export async function GET(request: Request) {
    const stream = new ReadableStream({
        start(controller) {
            const onProgress = (data: string) => {
                controller.enqueue(new TextEncoder().encode(data));
            };

            progressClients.add(onProgress);

            request.signal.addEventListener('abort', () => {
                progressClients.delete(onProgress);
                controller.close();
            });
        }
    });

    return new NextResponse(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        },
    });
}

// 下载输出目录：新的 sources（兼容老 downloads 由 /api/materials 读取）
const SOURCES_DIR = path.join(process.cwd(), 'sources');
if (!fs.existsSync(SOURCES_DIR)) {
    fs.mkdirSync(SOURCES_DIR, { recursive: true });
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// 从 yt-dlp 的输出中解析百分比/速度/ETA
const parseProgress = (data: string) => {
    const percentMatch = data.match(/(\d+\.?\d*)%/);
    const speedMatch = data.match(/(\d+\.?\d*\s*[KMG]iB\/s)/);
    const etaMatch = data.match(/ETA\s+(\d+:\d+)/);

    return {
        percentage: percentMatch ? parseFloat(percentMatch[1]) : 0,
        speed: speedMatch ? speedMatch[1] : undefined,
        eta: etaMatch ? etaMatch[1] : undefined
    };
};

// 触发下载：视频 + 英文字幕（自动字幕或原字幕），包含重试/忽略错误与字幕回退
export async function POST(req: Request) {
    try {
        const { url, type } = await req.json();

        const timestamp = Date.now();
        const videoDir = path.join(SOURCES_DIR, `${type}_${timestamp}`);
        fs.mkdirSync(videoDir, { recursive: true });

        try {
            // 下载视频和自动字幕（仅英文）
            // - 仅请求 en 系列，避免过多语言
            // - 增加重试和 sleep，降低 429 概率；-i 忽略部分错误，尽量拿到能拿的资源
            console.log('Starting video and subtitle download...');
            const videoCommand = `yt-dlp "${url}" \
                --newline --progress \
                --write-auto-subs --write-subs \
                --sub-langs "en,en-US,en-GB" \
                --sub-format "srt/best" \
                --convert-subs srt \
                --retries 3 --extractor-retries 3 --retry-sleep 2 \
                --sleep-requests 1 --sleep-interval 1 --max-sleep-interval 3 \
                -i \
                --output "${videoDir}/%(title)s.%(ext)s" \
                --verbose`;
            console.log('Command:', videoCommand);

            const videoProcess = exec(videoCommand);

            const forward = (chunk: any) => {
                const str = chunk?.toString?.() ?? '';
                const progress = parseProgress(str);
                if (progress.percentage > 0) {
                    sendProgressToClients(JSON.stringify({
                        type: 'progress',
                        url,
                        progress: { ...progress, stage: 'video' }
                    }));
                }
            };

            videoProcess.stdout?.on('data', (data) => {
                console.log('Download output:', data);
                forward(data);
            });

            videoProcess.stderr?.on('data', (data) => {
                console.error('Download error:', data);
                // yt-dlp 的进度常在 stderr 输出，这里同样尝试解析
                forward(data);
            });

            let processExitCode: number | null = null;
            await new Promise((resolve) => {
                videoProcess.on('close', (code) => {
                    console.log('Download process finished with code:', code);
                    processExitCode = code;
                    resolve(null);
                });
            });

            // 检查下载的文件
            console.log('Checking downloaded files...');
            let files = fs.readdirSync(videoDir);
            console.log('Files in directory (after main run):', files);

            // 目录中：非 .srt/.vtt 视为视频；.srt/.vtt 为字幕
            let videoFile = files.find(f => !f.endsWith('.srt') && !f.endsWith('.vtt'));
            let subtitleFiles = files.filter(f => f.endsWith('.srt') || f.endsWith('.vtt'));
            console.log('Found files (after main run):', { videoFile, subtitleFiles });

            // 如果没有字幕，尝试二次仅字幕下载作为回退（仅英文）
            if (!subtitleFiles.length) {
                console.log('No subtitles found. Attempting subtitles-only download...');
                const subOnlyCmd = `yt-dlp "${url}" \
                    --skip-download \
                    --write-auto-subs --write-subs \
                    --sub-langs "en,en-US,en-GB" \
                    --sub-format "srt/best" \
                    --convert-subs srt \
                    --retries 3 --extractor-retries 3 --retry-sleep 2 \
                    --sleep-requests 1 --sleep-interval 1 --max-sleep-interval 3 \
                    -i \
                    --output "${videoDir}/%(title)s.%(ext)s" \
                    --verbose`;
                console.log('Sub-only Command:', subOnlyCmd);
                await new Promise((resolve) => {
                    const p = exec(subOnlyCmd);
                    p.stdout?.on('data', (d) => console.log('Subs-only output:', d));
                    p.stderr?.on('data', (d) => console.error('Subs-only error:', d));
                    p.on('close', () => resolve(null));
                });

                files = fs.readdirSync(videoDir);
                console.log('Files in directory (after subs-only):', files);
                videoFile = files.find(f => !f.endsWith('.srt') && !f.endsWith('.vtt'));
                subtitleFiles = files.filter(f => f.endsWith('.srt') || f.endsWith('.vtt'));
                console.log('Found files (after subs-only):', { videoFile, subtitleFiles });
            }

            // 如果没有视频且主进程非 0，判为失败；否则允许字幕缺失
            if (!videoFile) {
                if (processExitCode !== 0) {
                    throw new Error('视频下载失败');
                }
            }

            // Persist to DB (upsert)
            try {
                const id = path.basename(videoDir);
                const now = Date.now();
                const transcriptFilesJson = JSON.stringify(subtitleFiles);
                // simple UPSERT by delete+insert (libsql sqlite without ON CONFLICT configured here)
                await db.delete(materialsTable).where((materialsTable as any).id.eq(id)).catch(() => { });
                await db.insert(materialsTable).values({
                    id,
                    title: null,
                    type: id.split('_')[0] as any,
                    lang: 'en',
                    directory: path.relative(process.cwd(), videoDir),
                    videoFile: videoFile || null,
                    transcriptFiles: transcriptFilesJson,
                    createdAt: now,
                    updatedAt: now,
                });
            } catch (e) {
                console.error('Persist material failed:', e);
            }

            return NextResponse.json({
                success: true,
                data: {
                    video: videoFile,
                    subtitles: subtitleFiles,
                    directory: path.relative(process.cwd(), videoDir)
                }
            });

        } catch (execError: any) {
            console.error('Execution error:', execError);

            if (execError.message.includes('command not found')) {
                return NextResponse.json({
                    success: false,
                    error: '系统未安装 yt-dlp，请先安装 yt-dlp'
                }, { status: 500 });
            }

            let errorMessage = '下载失败';

            if (execError.message.includes('members-only content')) {
                errorMessage = '无法下载会员专属内容';
            } else if (execError.message.includes('Private video')) {
                errorMessage = '无法下载私密视频';
            } else if (execError.message.includes('Video unavailable')) {
                errorMessage = '视频不可用或已被删除';
            } else if (execError.message.includes('This video is not available')) {
                errorMessage = '视频不可用';
            }

            if (fs.existsSync(videoDir)) {
                fs.rmSync(videoDir, { recursive: true, force: true });
            }

            return NextResponse.json({
                success: false,
                error: errorMessage,
                details: execError.message
            }, { status: 400 });
        }

    } catch (error) {
        console.error('General error:', error);
        return NextResponse.json({
            success: false,
            error: error instanceof Error ? error.message : '未知错误',
            details: error
        }, { status: 500 });
    }
}

