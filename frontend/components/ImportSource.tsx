'use client'
import React, { useState, useEffect } from 'react'

interface VideoSource {
    url: string;
    type: 'youtube' | 'bilibili';
    status: 'pending' | 'downloading' | 'completed' | 'error';
    error?: string;
    videoFile?: string;
    subtitleFiles?: string[];
    directory?: string;
    progress?: {
        percentage: number;
        speed?: string;
        eta?: string;
        stage: 'video' | 'subtitle';
    };
}

export default function ImportSource() {
    const [url, setUrl] = useState('');
    const [sources, setSources] = useState<VideoSource[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const eventSource = new EventSource('/api/download');

        eventSource.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'progress' && data.url) {
                setSources(prev => prev.map(source => {
                    if (source.url === data.url) {
                        return {
                            ...source,
                            status: 'downloading',
                            progress: data.progress
                        };
                    }
                    return source;
                }));
            }
        };

        eventSource.onerror = () => {
            eventSource.close();
        };

        return () => {
            eventSource.close();
        };
    }, []);

    const validateUrl = (url: string): { isValid: boolean; type?: 'youtube' | 'bilibili' } => {
        const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]+/;
        const bilibiliRegex = /^(https?:\/\/)?(www\.)?(bilibili\.com\/video\/)(av\d+|BV[\w-]+)/;

        if (youtubeRegex.test(url)) {
            return { isValid: true, type: 'youtube' };
        }
        if (bilibiliRegex.test(url)) {
            return { isValid: true, type: 'bilibili' };
        }
        return { isValid: false };
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        const validation = validateUrl(url);
        if (!validation.isValid || !validation.type) {
            setError('请输入有效的 YouTube 或 Bilibili 链接');
            return;
        }

        if (sources.some(source => source.url === url)) {
            setError('该视频已经在列表中');
            return;
        }

        const newSource: VideoSource = {
            url,
            type: validation.type,
            status: 'pending'
        };

        setSources(prev => [...prev, newSource]);
        setUrl('');

        try {
            const response = await fetch('/api/download', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url, type: validation.type })
            });

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.error || '下载失败');
            }

            if (!result.data.video) {
                throw new Error('视频下载失败，请检查链接是否有效');
            }

            setSources(prev =>
                prev.map(source =>
                    source.url === newSource.url
                        ? {
                            ...source,
                            status: 'completed',
                            videoFile: result.data.video,
                            subtitleFiles: result.data.subtitles,
                            directory: result.data.directory
                        }
                        : source
                )
            );

        } catch (err) {
            setSources(prev =>
                prev.map(source =>
                    source.url === newSource.url
                        ? { ...source, status: 'error', error: err instanceof Error ? err.message : '下载失败' }
                        : source
                )
            );
        }
    };

    return (
        <div className="p-4 border rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-4">导入视频源</h2>

            <form onSubmit={handleSubmit} className="mb-4">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="输入 YouTube 或 Bilibili 视频链接"
                        className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                        type="submit"
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        导入
                    </button>
                </div>
                {error && (
                    <p className="mt-2 text-red-500 text-sm">{error}</p>
                )}
            </form>

            <div className="space-y-2">
                {sources.map((source, index) => (
                    <div
                        key={index}
                        className="p-3 border rounded flex items-center justify-between"
                    >
                        <div className="flex items-center gap-2">
                            <span className={`text-sm ${source.type === 'youtube' ? 'text-red-500' : 'text-blue-500'}`}>
                                {source.type === 'youtube' ? 'YouTube' : 'Bilibili'}
                            </span>
                            <span className="text-sm truncate max-w-md">{source.url}</span>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                            <span className={`text-sm ${source.status === 'completed' ? 'text-green-500' :
                                source.status === 'error' ? 'text-red-500' :
                                    source.status === 'downloading' ? 'text-blue-500' :
                                        'text-gray-500'
                                }`}>
                                {source.status === 'pending' && '等待中'}
                                {source.status === 'downloading' && source.progress && (
                                    <div className="flex flex-col items-end">
                                        <div>下载中... {source.progress.percentage.toFixed(1)}%</div>
                                        {source.progress.speed && (
                                            <div className="text-xs">
                                                速度: {source.progress.speed}
                                                {source.progress.eta && ` • 剩余时间: ${source.progress.eta}`}
                                            </div>
                                        )}
                                        <div className="text-xs">
                                            {source.progress.stage === 'video' ? '正在下载视频' : '正在下载字幕'}
                                        </div>
                                    </div>
                                )}
                                {source.status === 'completed' && '已完成'}
                                {source.status === 'error' && source.error}
                            </span>
                            {source.status === 'completed' && (
                                <div className="text-xs text-gray-500">
                                    <div>视频: {source.videoFile}</div>
                                    <div>字幕: {source.subtitleFiles?.join(', ')}</div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}