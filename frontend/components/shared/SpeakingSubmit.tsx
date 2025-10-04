// SpeakingSubmit.tsx - 用户提交自己语音， 然后分析， 传递反馈值 
// 提供录音、提交和分析功能

'use client';

import { useState, useRef, useEffect } from 'react';

// 通用反馈类型定义
export interface AudioFeedback<T = any> {
    type: 'analysis' | 'error' | 'success' | 'recording';
    message: string;
    data?: T;
    timestamp: number;
}

interface SpeakingSubmitProps<T = any> {
    onAnalysisComplete?: () => void;
    onSetFeedback?: (feedback: AudioFeedback<T>) => void;
}

export default function SpeakingSubmit<T = any>({
    onAnalysisComplete,
    onSetFeedback
}: SpeakingSubmitProps<T>) {
    const [isRecording, setIsRecording] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [hasRecording, setHasRecording] = useState(false);
    const [recordingDuration, setRecordingDuration] = useState(0);
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [audioUrl, setAudioUrl] = useState<any>(null);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // 录音时长计时器
    useEffect(() => {
        if (isRecording) {
            const startTime = Date.now();
            durationIntervalRef.current = setInterval(() => {
                setRecordingDuration(Math.floor(((Date.now() - startTime) / 1000)));
            }, 100);
        } else {
            if (durationIntervalRef.current) {
                clearInterval(durationIntervalRef.current);
                durationIntervalRef.current = null;
            }
        }

        return () => {
            if (durationIntervalRef.current) {
                clearInterval(durationIntervalRef.current);
            }
        };
    }, [isRecording]);

    // 清理函数
    useEffect(() => {
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
            if (audioUrl) {
                URL.revokeObjectURL(audioUrl);
            }
        };
    }, []);

    // 开始录音
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    sampleRate: 44100
                }
            });

            streamRef.current = stream;
            const mediaRecorder = new MediaRecorder(stream, {
                mimeType: 'audio/webm'
            });

            mediaRecorderRef.current = mediaRecorder;

            const chunks: BlobPart[] = [];

            mediaRecorder.ondataavailable = (event) => {
                chunks.push(event.data);
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'audio/webm' });
                setAudioBlob(blob);
                setHasRecording(true);

                // 创建音频URL用于播放
                const url = URL.createObjectURL(blob);
                setAudioUrl(url);

                // 发送feedback
                if (onSetFeedback) {
                    onSetFeedback({
                        type: 'recording',
                        message: '录音完成',
                        data: blob,
                        timestamp: Date.now()
                    } as AudioFeedback);
                }
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingDuration(0);

            // 发送feedback
            if (onSetFeedback) {
                onSetFeedback({
                    type: 'recording',
                    message: '开始录音',
                    timestamp: Date.now()
                } as AudioFeedback);
            }

        } catch (error) {
            console.error('录音失败:', error);
            if (onSetFeedback) {
                onSetFeedback({
                    type: 'error',
                    message: '录音失败，请检查麦克风权限',
                    timestamp: Date.now()
                } as AudioFeedback);
            }
        }
    };

    // 停止录音
    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);

            // 停止所有轨道
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        }
    };

    // 播放录音
    const playRecording = () => {
        if (audioUrl) {
            if (audioRef.current) {
                audioRef.current.play();
                setIsPlaying(true);
            }
        }
    };

    // 停止播放
    const stopPlayback = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            setIsPlaying(false);
        }
    };

    // 重置录音
    const resetRecording = () => {
        stopRecording();
        stopPlayback();
        setHasRecording(false);
        setRecordingDuration(0);
        setAudioBlob(null);
        if (audioUrl) {
            URL.revokeObjectURL(audioUrl);
            setAudioUrl(null);
        }
    };

    // 格式化时间显示
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="space-y-4 p-4 border rounded-lg bg-white">
            <h3 className="text-lg font-medium">录音练习</h3>

            {/* 录音时长显示 */}
            <div className="text-center">
                <div className="text-2xl font-mono text-blue-600">
                    {formatTime(recordingDuration)}
                </div>
                <div className="text-sm text-gray-500">
                    {isRecording ? '正在录音...' : hasRecording ? '录音完成' : '准备录音'}
                </div>
            </div>

            {/* 录音控制按钮 */}
            <div className="flex justify-center space-x-4">
                {!hasRecording ? (
                    <button
                        onClick={isRecording ? stopRecording : startRecording}
                        className={`px-6 py-2 rounded-lg font-medium transition-colors ${isRecording
                            ? 'bg-red-500 text-white hover:bg-red-600'
                            : 'bg-blue-500 text-white hover:bg-blue-600'
                            }`}
                    >
                        {isRecording ? '停止录音' : '开始录音'}
                    </button>
                ) : (
                    <>
                        <button
                            onClick={isPlaying ? stopPlayback : playRecording}
                            disabled={!hasRecording}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${isPlaying
                                ? 'bg-red-500 text-white hover:bg-red-600'
                                : 'bg-green-500 text-white hover:bg-green-600'
                                }`}
                        >
                            {isPlaying ? '停止播放' : '播放'}
                        </button>

                        <button
                            onClick={resetRecording}
                            className="px-4 py-2 rounded-lg font-medium bg-gray-500 text-white hover:bg-gray-600 transition-colors"
                        >
                            重新录音
                        </button>

                        <button
                            onClick={() => {
                                if (onAnalysisComplete) {
                                    onAnalysisComplete();
                                }
                                // 这里可以添加分析逻辑
                                if (onSetFeedback) {
                                    onSetFeedback({
                                        type: 'analysis',
                                        message: '录音分析完成（模拟）',
                                        data: audioBlob,
                                        timestamp: Date.now()
                                    } as AudioFeedback);
                                }
                            }}
                            className="px-4 py-2 rounded-lg font-medium bg-purple-500 text-white hover:bg-purple-600 transition-colors"
                        >
                            分析录音
                        </button>
                    </>
                )}
            </div>

            {/* 隐藏的音频元素 */}
            {audioUrl && (
                <audio
                    ref={audioRef}
                    src={audioUrl}
                    onEnded={() => setIsPlaying(false)}
                    style={{ display: 'none' }}
                />
            )}
        </div>
    );
}
