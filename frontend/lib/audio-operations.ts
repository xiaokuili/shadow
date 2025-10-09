// 音频操作服务
// 提供录音、播放等前端操作功能

import { AudioFile } from './audio-storage';

export interface RecordingOptions {
    sampleRate?: number;
    echoCancellation?: boolean;
    noiseSuppression?: boolean;
    mimeType?: string;
}

export interface AudioOperationsCallbacks {
    onRecordingStart?: () => void;
    onRecordingStop?: (audioFile: AudioFile) => void;
    onPlayStart?: (audioFile: AudioFile) => void;
    onPlayStop?: (audioFile: AudioFile) => void;
}

class AudioOperations {
    private mediaRecorder: MediaRecorder | null = null;
    private stream: MediaStream | null = null;
    private chunks: BlobPart[] = [];
    private currentAudio: HTMLAudioElement | null = null;
    private callbacks: AudioOperationsCallbacks = {};

    constructor(callbacks?: AudioOperationsCallbacks) {
        this.callbacks = callbacks || {};
    }

    // 设置回调函数
    setCallbacks(callbacks: AudioOperationsCallbacks) {
        this.callbacks = { ...this.callbacks, ...callbacks };
    }

    // 开始录音
    async startRecording(options: RecordingOptions = {}): Promise<void> {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    sampleRate: options.sampleRate || 44100,
                    echoCancellation: options.echoCancellation ?? true,
                    noiseSuppression: options.noiseSuppression ?? true,
                }
            });

            this.stream = stream;
            this.chunks = [];

            const mimeType = options.mimeType || 'audio/webm';
            this.mediaRecorder = new MediaRecorder(stream, { mimeType });

            this.mediaRecorder.ondataavailable = (event) => {
                this.chunks.push(event.data);
            };

            this.mediaRecorder.onstop = () => {
                const blob = new Blob(this.chunks, { type: mimeType });
                // 这里需要调用存储服务来创建音频文件
                // 暂时返回一个简单的文件对象
                const audioFile: AudioFile = {
                    id: `audio_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    name: `recording_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.webm`,
                    url: URL.createObjectURL(blob),
                    blob,
                    size: blob.size,
                    createdAt: new Date(),
                };
                this.callbacks.onRecordingStop?.(audioFile);
            };

            this.mediaRecorder.start();
            this.callbacks.onRecordingStart?.();

        } catch (error) {
            throw new Error(`录音失败: ${error instanceof Error ? error.message : '未知错误'}`);
        }
    }

    // 停止录音
    stopRecording(): void {
        if (!this.mediaRecorder || this.mediaRecorder.state !== 'recording') {
            return;
        }

        this.mediaRecorder.stop();
        this.cleanupStream();
    }

    // 播放音频
    async playAudio(audioFile: AudioFile): Promise<void> {
        try {
            // 停止当前播放
            this.stopAudio();

            this.currentAudio = new Audio(audioFile.url);

            this.currentAudio.onplay = () => {
                this.callbacks.onPlayStart?.(audioFile);
            };

            this.currentAudio.onended = () => {
                this.callbacks.onPlayStop?.(audioFile);
                this.currentAudio = null;
            };

            await this.currentAudio.play();

        } catch (error) {
            throw new Error(`播放失败: ${error instanceof Error ? error.message : '未知错误'}`);
        }
    }

    // 停止播放
    stopAudio(): void {
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio.currentTime = 0;
            this.currentAudio = null;
        }
    }

    // 暂停播放
    pauseAudio(): void {
        if (this.currentAudio && !this.currentAudio.paused) {
            this.currentAudio.pause();
        }
    }

    // 恢复播放
    resumeAudio(): void {
        if (this.currentAudio && this.currentAudio.paused) {
            this.currentAudio.play();
        }
    }

    // 检查是否正在录音
    isRecording(): boolean {
        return this.mediaRecorder?.state === 'recording';
    }

    // 检查是否正在播放
    isPlaying(): boolean {
        return this.currentAudio ? !this.currentAudio.paused : false;
    }

    // 获取当前播放的音频文件
    getCurrentAudioFile(): AudioFile | null {
        if (!this.currentAudio) return null;

        const currentUrl = this.currentAudio.src;
        // 这里需要从存储服务获取文件信息
        return null;
    }

    // 清理媒体流
    private cleanupStream(): void {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
    }

    // 销毁操作管理器
    destroy(): void {
        this.stopAudio();
        this.cleanupStream();
    }
}

// 创建单例实例
let audioOperationsInstance: AudioOperations | null = null;

// 获取音频操作实例
export function getAudioOperations(callbacks?: AudioOperationsCallbacks): AudioOperations {
    if (!audioOperationsInstance) {
        audioOperationsInstance = new AudioOperations(callbacks);
    }

    if (callbacks) {
        audioOperationsInstance.setCallbacks(callbacks);
    }

    return audioOperationsInstance;
}

// 销毁音频操作实例
export function destroyAudioOperations(): void {
    if (audioOperationsInstance) {
        audioOperationsInstance.destroy();
        audioOperationsInstance = null;
    }
}

// 导出默认实例
export default getAudioOperations;
