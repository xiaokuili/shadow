// 音频文件管理服务
// 提供录音、上传、播放、删除等音频文件管理功能

// 生成随机ID
function generateRandomId(): string {
    return `material_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export interface AudioFile {
    id: string;
    name: string;
    url: string;
    blob?: Blob;
    duration?: number;
    size?: number;
    createdAt: Date;
    materialId?: string;
}

export interface RecordingOptions {
    sampleRate?: number;
    echoCancellation?: boolean;
    noiseSuppression?: boolean;
    mimeType?: string;
}

export interface UploadOptions {
    materialId?: string;
    onProgress?: (progress: number) => void;
}

export interface AudioManagerCallbacks {
    onRecordingStart?: () => void;
    onRecordingStop?: (audioFile: AudioFile) => void;
    onUploadStart?: () => void;
    onUploadComplete?: (audioFile: AudioFile) => void;
    onUploadError?: (error: Error) => void;
    onPlayStart?: (audioFile: AudioFile) => void;
    onPlayStop?: (audioFile: AudioFile) => void;
}

class AudioManager {
    private mediaRecorder: MediaRecorder | null = null;
    private stream: MediaStream | null = null;
    private chunks: BlobPart[] = [];
    private audioFiles: Map<string, AudioFile> = new Map();
    private currentAudio: HTMLAudioElement | null = null;
    private callbacks: AudioManagerCallbacks = {};

    constructor(callbacks?: AudioManagerCallbacks) {
        this.callbacks = callbacks || {};
    }

    // 设置回调函数
    setCallbacks(callbacks: AudioManagerCallbacks) {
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
                const audioFile = this.createAudioFile(blob);
                this.audioFiles.set(audioFile.id, audioFile);
                this.callbacks.onRecordingStop?.(audioFile);
            };

            this.mediaRecorder.start();
            this.callbacks.onRecordingStart?.();

        } catch (error) {
            throw new Error(`录音失败: ${error instanceof Error ? error.message : '未知错误'}`);
        }
    }

    // 停止录音
    stopRecording(): AudioFile | null {
        if (!this.mediaRecorder || this.mediaRecorder.state !== 'recording') {
            return null;
        }

        this.mediaRecorder.stop();
        this.cleanupStream();

        // 返回最后创建的音频文件
        const files = Array.from(this.audioFiles.values());
        return files[files.length - 1] || null;
    }

    // 上传音频文件
    async uploadAudio(audioFile: AudioFile, options: UploadOptions = {}): Promise<string> {
        if (!audioFile.blob) {
            throw new Error('音频文件数据不存在');
        }

        try {
            this.callbacks.onUploadStart?.();

            const formData = new FormData();
            formData.append('file', audioFile.blob, audioFile.name);

            if (options.materialId) {
                formData.append('materialId', options.materialId);
            } else {
                formData.append('materialId', generateRandomId());
            }

            const response = await fetch('/api/uploads/audio', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error(`上传失败: ${response.status}`);
            }

            const result = await response.json();
            const fileUrl = result.data?.fileUrl;

            if (!fileUrl) {
                throw new Error('上传响应格式错误');
            }

            // 更新音频文件的URL
            const updatedAudioFile = { ...audioFile, url: fileUrl };
            this.audioFiles.set(audioFile.id, updatedAudioFile);

            this.callbacks.onUploadComplete?.(updatedAudioFile);
            return fileUrl;

        } catch (error) {
            const err = error instanceof Error ? error : new Error('上传失败');
            this.callbacks.onUploadError?.(err);
            throw err;
        }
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

    // 获取音频文件
    getAudioFile(id: string): AudioFile | undefined {
        return this.audioFiles.get(id);
    }

    // 获取所有音频文件
    getAllAudioFiles(): AudioFile[] {
        return Array.from(this.audioFiles.values());
    }

    // 删除音频文件
    deleteAudioFile(id: string): boolean {
        return this.audioFiles.delete(id);
    }

    // 清空所有音频文件
    clearAudioFiles(): void {
        this.audioFiles.clear();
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
        return Array.from(this.audioFiles.values()).find(file => file.url === currentUrl) || null;
    }

    // 创建音频文件对象
    private createAudioFile(blob: Blob): AudioFile {
        const id = `audio_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const url = URL.createObjectURL(blob);

        return {
            id,
            name: `recording_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.webm`,
            url,
            blob,
            size: blob.size,
            createdAt: new Date(),
        };
    }

    // 清理媒体流
    private cleanupStream(): void {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
    }

    // 销毁管理器
    destroy(): void {
        this.stopAudio();
        this.cleanupStream();
        this.clearAudioFiles();

        // 清理所有对象URL
        this.audioFiles.forEach(file => {
            if (file.url.startsWith('blob:')) {
                URL.revokeObjectURL(file.url);
            }
        });
    }
}

// 创建单例实例
let audioManagerInstance: AudioManager | null = null;

// 获取音频管理器实例
export function getAudioManager(callbacks?: AudioManagerCallbacks): AudioManager {
    if (!audioManagerInstance) {
        audioManagerInstance = new AudioManager(callbacks);
    }

    if (callbacks) {
        audioManagerInstance.setCallbacks(callbacks);
    }

    return audioManagerInstance;
}

// 销毁音频管理器实例
export function destroyAudioManager(): void {
    if (audioManagerInstance) {
        audioManagerInstance.destroy();
        audioManagerInstance = null;
    }
}

// 导出默认实例
export default getAudioManager;
