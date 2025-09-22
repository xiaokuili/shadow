import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const execAsync = promisify(exec);

// 创建一个全局的事件发射器来处理进度更新
const progressClients = new Set<(data: string) => void>();

export function sendProgressToClients(data: string) {
    for (const client of progressClients) {
        client(`data: ${data}\n\n`);
    }
}

// SSE 端点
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

const DOWNLOAD_DIR = path.join(process.cwd(), 'downloads');
if (!fs.existsSync(DOWNLOAD_DIR)) {
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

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

export async function POST(req: Request) {
    try {
        const { url, type } = await req.json();

        const timestamp = Date.now();
        const videoDir = path.join(DOWNLOAD_DIR, `${type}_${timestamp}`);
        fs.mkdirSync(videoDir, { recursive: true });

        try {
            // 下载视频
            const videoCommand = `yt-dlp "${url}" --newline --progress --output "${videoDir}/%(title)s.%(ext)s"`;
            const videoProcess = exec(videoCommand);

            videoProcess.stdout?.on('data', (data) => {
                const progress = parseProgress(data.toString());
                sendProgressToClients(JSON.stringify({
                    type: 'progress',
                    url,
                    progress: {
                        ...progress,
                        stage: 'video'
                    }
                }));
            });

            await new Promise((resolve, reject) => {
                videoProcess.on('close', (code) => {
                    if (code === 0) resolve(null);
                    else reject(new Error(`Video download failed with code ${code}`));
                });
            });

            await delay(2000);

            // 下载字幕
            const subtitleLanguages = ['en'];
            for (const lang of subtitleLanguages) {
                try {
                    const subtitleCommand = `yt-dlp "${url}" --newline --progress --skip-download --write-sub --sub-lang ${lang} --convert-subs srt --output "${videoDir}/%(title)s.%(ext)s"`;
                    const subtitleProcess = exec(subtitleCommand);

                    subtitleProcess.stdout?.on('data', (data) => {
                        const progress = parseProgress(data.toString());
                        sendProgressToClients(JSON.stringify({
                            type: 'progress',
                            url,
                            progress: {
                                ...progress,
                                stage: 'subtitle'
                            }
                        }));
                    });

                    await new Promise((resolve) => {
                        subtitleProcess.on('close', resolve);
                    });

                    await delay(2000);
                } catch (subtitleError) {
                    console.warn(`Failed to download ${lang} subtitles:`, subtitleError);
                }
            }

            const files = fs.readdirSync(videoDir);
            const videoFile = files.find(f => !f.endsWith('.srt'));
            const subtitleFiles = files.filter(f => f.endsWith('.srt'));

            if (!videoFile) {
                throw new Error('视频下载失败');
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