// 音频存储管理服务
// 提供音频文件的上传、下载、删除等存储功能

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

export interface UploadOptions {
    materialId?: string;
    onProgress?: (progress: number) => void;
}

export interface StorageCallbacks {
    onUploadStart?: () => void;
    onUploadComplete?: (audioFile: AudioFile) => void;
    onUploadError?: (error: Error) => void;
}

class AudioStorage {
    private audioFiles: Map<string, AudioFile> = new Map();
    private callbacks: StorageCallbacks = {};

    constructor(callbacks?: StorageCallbacks) {
        this.callbacks = callbacks || {};
    }

    // 设置回调函数
    setCallbacks(callbacks: StorageCallbacks) {
        this.callbacks = { ...this.callbacks, ...callbacks };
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

    // 创建音频文件对象
    createAudioFile(blob: Blob): AudioFile {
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

    // 销毁存储管理器
    destroy(): void {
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
let audioStorageInstance: AudioStorage | null = null;

// 获取音频存储实例
export function getAudioStorage(callbacks?: StorageCallbacks): AudioStorage {
    if (!audioStorageInstance) {
        audioStorageInstance = new AudioStorage(callbacks);
    }

    if (callbacks) {
        audioStorageInstance.setCallbacks(callbacks);
    }

    return audioStorageInstance;
}

// 销毁音频存储实例
export function destroyAudioStorage(): void {
    if (audioStorageInstance) {
        audioStorageInstance.destroy();
        audioStorageInstance = null;
    }
}

// 导出默认实例
export default getAudioStorage;
