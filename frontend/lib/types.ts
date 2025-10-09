// 元音数据类型定义

export interface VowelData {
    id: string;
    symbol: string;
    name: string;
    description: string;
    // 舌位信息
    tonguePosition: {
        frontness: number; // 前后位置 0-100 (0=前, 100=后)
        height: number;    // 高低位置 0-100 (0=高, 100=低)
    };
    // F1/F2目标值 (Hz)
    targetF1: number;
    targetF2: number;
    // 中文发音提示
    chineseHint: string;
    // 发音技巧
    pronunciationTips: string[];
    // 发音相关
    pronunciation: {
        audioUrl?: string;        // 在线音频文件URL
        localAudioPath?: string;  // 本地音频文件路径
        speechText?: string;      // 语音合成备用文本
        isSupported: boolean;     // 是否支持发音
    };
}

// 用户录音分析结果
export interface AudioAnalysis {
    f1: number;           // 用户录音的F1值 (Hz)
    f2: number;           // 用户录音的F2值 (Hz)
    confidence: number;   // 分析置信度 0-1
    timestamp: number;    // 录音时间戳
    duration: number;     // 录音时长 (ms)
}

