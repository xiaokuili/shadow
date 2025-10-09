// SpeakingSubmit.tsx - 用户提交自己语音， 然后分析， 传递反馈值 
// 提供录音、提交和分析功能

'use client';

import { useState, useRef, useEffect } from 'react';
import { getAudioOperations, AudioOperationsCallbacks } from '@/lib/audio-operations';
import { AudioFile, getAudioStorage } from '@/lib/audio-storage';

// 通用反馈类型定义
export interface AudioFeedback<T = any> {
    type: 'analysis' | 'error' | 'success' | 'recording';
    message: string;
    data?: T;
    timestamp: number;
}

interface SpeakingSubmitProps<T = any> {
    onAnalysisComplete?: (audioFile: AudioFile) => void;
    onSetFeedback?: (feedback: AudioFeedback<T>) => void;
    materialId?: string;
}

export default function SpeakingSubmit<T = any>({
    onAnalysisComplete,
    onSetFeedback,
    materialId
}: SpeakingSubmitProps<T>) {
    const [isRecording, setIsRecording] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [hasRecording, setHasRecording] = useState(false);
    const [recordingDuration, setRecordingDuration] = useState(0);
    const [currentAudioFile, setCurrentAudioFile] = useState<AudioFile | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const audioManagerRef = useRef(getAudioOperations());
    const audioStorageRef = useRef(getAudioStorage());
    const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // 设置音频管理器回调
    useEffect(() => {
        const callbacks: AudioOperationsCallbacks = {
            onRecordingStart: () => {
                setIsRecording(true);
                setRecordingDuration(0);
                onSetFeedback?.({
                    type: 'recording',
                    message: '开始录音',
                    timestamp: Date.now()
                });
            },
            onRecordingStop: (audioFile: AudioFile) => {
                setIsRecording(false);
                setHasRecording(true);
                setCurrentAudioFile(audioFile);
                onSetFeedback?.({
                    type: 'recording',
                    message: '录音完成',
                    data: audioFile as T,
                    timestamp: Date.now()
                });
            },
            onPlayStart: (audioFile: AudioFile) => {
                onSetFeedback?.({
                    type: 'recording',
                    message: '开始播放',
                    timestamp: Date.now()
                });
            },
            onPlayStop: (audioFile: AudioFile) => {
                onSetFeedback?.({
                    type: 'recording',
                    message: '播放结束',
                    timestamp: Date.now()
                });
            }
        };

        audioManagerRef.current.setCallbacks(callbacks);
    }, [onSetFeedback, onAnalysisComplete]);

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
            audioManagerRef.current.stopAudio();
        };
    }, []);

    // 开始录音
    const startRecording = async () => {
        try {
            await audioManagerRef.current.startRecording({
                sampleRate: 44100,
                echoCancellation: true,
                noiseSuppression: true,
                mimeType: 'audio/webm'
            });
        } catch (error) {
            console.error('录音失败:', error);
            onSetFeedback?.({
                type: 'error',
                message: `录音失败: ${error instanceof Error ? error.message : '未知错误'}`,
                timestamp: Date.now()
            });
        }
    };

    // 停止录音
    const stopRecording = () => {
        audioManagerRef.current.stopRecording();
        // 音频文件会在 onRecordingStop 回调中设置
    };

    // 播放录音
    const playRecording = async () => {
        if (!currentAudioFile) return;

        try {
            await audioManagerRef.current.playAudio(currentAudioFile);
        } catch (error) {
            console.error('播放失败:', error);
            onSetFeedback?.({
                type: 'error',
                message: `播放失败: ${error instanceof Error ? error.message : '未知错误'}`,
                timestamp: Date.now()
            });
        }
    };

    // 停止播放
    const stopPlayback = () => {
        audioManagerRef.current.stopAudio();
    };

    // 暂停播放
    const pausePlaying = () => {
        audioManagerRef.current.pauseAudio();
    };

    // 恢复播放
    const resumePlaying = () => {
        audioManagerRef.current.resumeAudio();
    };

    // 上传并分析
    const uploadAndAnalyze = async () => {
        if (!currentAudioFile) return;

        try {
            setIsUploading(true);
            const fileUrl = await audioStorageRef.current.uploadAudio(currentAudioFile, {
                materialId,
                onProgress: (progress: number) => {
                    console.log(`上传进度: ${progress}%`);
                }
            });

            setIsUploading(false);
            onSetFeedback?.({
                type: 'success',
                message: '上传成功',
                data: currentAudioFile as T,
                timestamp: Date.now()
            });
            onAnalysisComplete?.(currentAudioFile);
        } catch (error: any) {
            setIsUploading(false);
            onSetFeedback?.({
                type: 'error',
                message: `上传失败: ${error.message}`,
                timestamp: Date.now()
            });
        }
    };

    // 重置录音
    const resetRecording = () => {
        audioManagerRef.current.stopAudio();
        setHasRecording(false);
        setCurrentAudioFile(null);
        setRecordingDuration(0);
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
                            disabled={!hasRecording || isUploading}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${isPlaying
                                ? 'bg-red-500 text-white hover:bg-red-600'
                                : 'bg-green-500 text-white hover:bg-green-600'
                                } disabled:bg-gray-300 disabled:cursor-not-allowed`}
                        >
                            {isPlaying ? '停止播放' : '播放'}
                        </button>

                        <button
                            onClick={resetRecording}
                            disabled={isUploading}
                            className="px-4 py-2 rounded-lg font-medium bg-gray-500 text-white hover:bg-gray-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                        >
                            重新录音
                        </button>

                        <button
                            onClick={uploadAndAnalyze}
                            disabled={!hasRecording || isUploading}
                            className="px-4 py-2 rounded-lg font-medium bg-purple-500 text-white hover:bg-purple-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                        >
                            {isUploading ? '上传中...' : '上传并分析'}
                        </button>
                    </>
                )}
            </div>

        </div>
    );
}
