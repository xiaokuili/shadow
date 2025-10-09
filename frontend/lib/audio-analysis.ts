// 示例：不同的分析模式

import { audioApi } from "@/lib/backend/backend-api";

// 分析函数类型定义
export type AnalysisFunction = (audioFile: File) => Promise<{
    f1f2?: any;
    waveform?: any;
    [key: string]: any;
}>;

// 1. 默认分析模式（F1F2 + 波形）
export const defaultAnalysis: AnalysisFunction = async (audioFile: File) => {
    const result = await audioApi.analyzeAudio(audioFile);

    if (result.f1f2.succeed && result.waveform.succeed) {
        return {
            f1f2: result.f1f2.data || undefined,
            waveform: result.waveform.data || undefined
        };
    } else {
        const errorMsg = result.f1f2.msg || result.waveform.msg || '分析失败';
        throw new Error(errorMsg);
    }
};

// 2. 仅F1F2分析模式
export const f1f2OnlyAnalysis: AnalysisFunction = async (audioFile: File) => {
    const result = await audioApi.getF1F2Data(audioFile);

    if (result.succeed) {
        return {
            f1f2: result.data || undefined
        };
    } else {
        throw new Error(result.msg || 'F1F2分析失败');
    }
};

// 3. 仅波形分析模式
export const waveformOnlyAnalysis: AnalysisFunction = async (audioFile: File) => {
    const result = await audioApi.getWaveformData(audioFile);

    if (result.succeed) {
        return {
            waveform: result.data || undefined
        };
    } else {
        throw new Error(result.msg || '波形分析失败');
    }
};

// 4. 自定义分析模式（可以添加其他分析逻辑）
export const customAnalysis: AnalysisFunction = async (audioFile: File) => {
    // 可以调用其他API或添加自定义处理逻辑
    const result = await audioApi.analyzeAudio(audioFile);

    if (result.f1f2.succeed && result.waveform.succeed) {
        // 添加自定义处理
        const customData = {
            f1f2: result.f1f2.data || undefined,
            waveform: result.waveform.data || undefined,
            // 添加自定义字段
            customMetric: calculateCustomMetric(result.f1f2.data),
            analysisMode: 'custom'
        };

        return customData;
    } else {
        const errorMsg = result.f1f2.msg || result.waveform.msg || '分析失败';
        throw new Error(errorMsg);
    }
};

// 辅助函数
function calculateCustomMetric(f1f2Data: any) {
    // 自定义计算逻辑
    return {
        averageF1: f1f2Data?.frequencies?.reduce((sum: number, point: any) => sum + point.f1, 0) / f1f2Data?.frequencies?.length || 0,
        averageF2: f1f2Data?.frequencies?.reduce((sum: number, point: any) => sum + point.f2, 0) / f1f2Data?.frequencies?.length || 0
    };
}

// 统一的音频分析入口 - 外部调用的唯一接口
export const analyzeAudio = {
    // 默认分析（推荐使用）
    default: defaultAnalysis,

    // 仅F1F2分析
    f1f2Only: f1f2OnlyAnalysis,

    // 仅波形分析
    waveformOnly: waveformOnlyAnalysis,

    // 自定义分析
    custom: customAnalysis
};

// 使用示例：
// import { analyzeAudio } from "@/lib/analysis-modes";
// 
// // 在组件中使用
// const result = await analyzeAudio.default(audioFile);
// const f1f2Result = await analyzeAudio.f1f2Only(audioFile);
//
// // 或者直接使用分析函数
// <SpeakingSubmit 
//     onSubmit={handleSubmit} 
//     onAnalyze={analyzeAudio.f1f2Only}  // 使用不同的分析模式
// />
