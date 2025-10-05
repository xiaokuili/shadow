// API服务文件 - 调用后端音频分析接口

// 类型定义
export interface F1F2Data {
    f1: number;
    f2: number;
    timestamp: number;
}

export interface AudioF1F2Response {
    frequencies: F1F2Data[];
    sample_rate: number;
    duration: number;
}

export interface WaveformData {
    amplitude: number;
    timestamp: number;
}

export interface AudioWaveformResponse {
    waveform: WaveformData[];
    sample_rate: number;
    duration: number;
}

export interface StandardResponse<T> {
    data: T | null;
    msg: string;
    succeed: boolean;
}

export interface ErrorResponse {
    data: any;
    msg: string;
    succeed: boolean;
}

// API基础配置
const API_BASE_URL = 'http://localhost:8000/api/v1';

// 通用请求函数
async function apiRequest<T>(
    endpoint: string,
    method: 'GET' | 'POST' = 'GET',
    body?: FormData | any
): Promise<StandardResponse<T>> {
    try {
        const url = `${API_BASE_URL}${endpoint}`;

        const options: RequestInit = {
            method,
            headers: {},
        };

        // 如果是FormData，不设置Content-Type，让浏览器自动设置
        if (body instanceof FormData) {
            options.body = body;
        } else if (body) {
            options.headers = {
                'Content-Type': 'application/json',
            };
            options.body = JSON.stringify(body);
        }

        const response = await fetch(url, options);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('API请求失败:', error);
        throw error;
    }
}

// 音频分析API - 内部使用，不对外暴露
const audioApi = {
    // 获取F1F2频率数据
    async getF1F2Data(audioFile: File): Promise<StandardResponse<AudioF1F2Response>> {
        const formData = new FormData();
        formData.append('audio_file', audioFile);

        return apiRequest<AudioF1F2Response>('/audio/f1-f2', 'POST', formData);
    },

    // 获取波形数据
    async getWaveformData(audioFile: File): Promise<StandardResponse<AudioWaveformResponse>> {
        const formData = new FormData();
        formData.append('audio_file', audioFile);

        return apiRequest<AudioWaveformResponse>('/audio/waveform', 'POST', formData);
    },

    // 同时获取F1F2和波形数据
    async analyzeAudio(audioFile: File): Promise<{
        f1f2: StandardResponse<AudioF1F2Response>;
        waveform: StandardResponse<AudioWaveformResponse>;
    }> {
        const [f1f2Result, waveformResult] = await Promise.all([
            this.getF1F2Data(audioFile),
            this.getWaveformData(audioFile)
        ]);

        return {
            f1f2: f1f2Result,
            waveform: waveformResult
        };
    }
};

// 内部导出，仅供 analysis-modes.ts 使用
export { audioApi };
