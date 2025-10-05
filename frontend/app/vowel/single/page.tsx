'use client';

import { useState } from 'react';
import { VowelStats, VowelList, VowelGuide, VowelFeedback } from "@/components/vowel/single";
import SpeakingSubmit, { AnalysisResult, AnalysisFunction } from "@/components/shared/SpeakingSubmit";
import { audioApi } from "@/lib/api";

export default function IsolatedTrainingPage() {
    const [selectedVowel, setSelectedVowel] = useState<string>('');
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

    const handleVowelSelect = (vowelId: string) => {
        setSelectedVowel(vowelId);
        console.log('选中元音:', vowelId);
    };

    // 音频分析函数
    const analyzeAudio: AnalysisFunction = async (audioFile: File) => {
        const result = await audioApi.analyzeAudio(audioFile);

        // 检查结果
        if (result.f1f2.succeed && result.waveform.succeed) {
            const analysisData = {
                f1f2: result.f1f2.data || undefined,
                waveform: result.waveform.data || undefined
            };

            // 更新状态
            setAnalysisResult(analysisData);

            return analysisData;
        } else {
            // 处理API错误
            const errorMsg = result.f1f2.msg || result.waveform.msg || '分析失败';
            throw new Error(errorMsg);
        }
    };


    return (
        <div className="space-y-6">
            {/* 页面标题和预计时间 */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-semibold text-gray-900">独立训练</h2>
                    <p className="text-gray-600">DJ音标舌位精准发音训练</p>
                </div>
                <div className="text-right">
                    <div className="text-sm text-gray-500">预计学习时间</div>
                    <div className="text-lg font-semibold text-blue-600">15 分钟</div>
                </div>
            </div>

            {/* 1. 训练统计 */}
            <VowelStats />

            {/* 2. 元音选择列表 */}
            <VowelList
                selectedVowel={selectedVowel}
                onSelectVowel={handleVowelSelect}
            />

            {/* 3. 元音指导信息 */}
            <VowelGuide selectedVowelId={selectedVowel} />

            {/* 4. 发音反馈结果 */}
            <VowelFeedback />

            {/* 5. 录音练习组件 */}
            <SpeakingSubmit
                onSubmit={analyzeAudio}
            />

            {/* 6. 分析结果展示 */}
            {analysisResult && (
                <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium mb-3 text-blue-800">音频分析结果</h4>

                    {/* F1F2频率数据 */}
                    {analysisResult.f1f2 && (
                        <div className="mb-4">
                            <h5 className="font-medium text-blue-700 mb-2">F1F2频率数据</h5>
                            <div className="bg-white p-3 rounded border">
                                <p><strong>采样率:</strong> {analysisResult.f1f2.sample_rate} Hz</p>
                                <p><strong>时长:</strong> {analysisResult.f1f2.duration.toFixed(2)} 秒</p>
                                <p><strong>频率点数量:</strong> {analysisResult.f1f2.frequencies.length}</p>

                                {/* 显示前几个频率点 */}
                                {analysisResult.f1f2.frequencies.length > 0 && (
                                    <div className="mt-2">
                                        <p className="text-sm text-gray-600 mb-1">前5个频率点:</p>
                                        <div className="text-xs space-y-1">
                                            {analysisResult.f1f2.frequencies.slice(0, 5).map((point, index) => (
                                                <div key={index} className="flex justify-between">
                                                    <span>时间: {point.timestamp.toFixed(3)}s</span>
                                                    <span>F1: {point.f1.toFixed(1)}Hz</span>
                                                    <span>F2: {point.f2.toFixed(1)}Hz</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* 波形数据 */}
                    {analysisResult.waveform && (
                        <div>
                            <h5 className="font-medium text-blue-700 mb-2">波形数据</h5>
                            <div className="bg-white p-3 rounded border">
                                <p><strong>采样率:</strong> {analysisResult.waveform.sample_rate} Hz</p>
                                <p><strong>时长:</strong> {analysisResult.waveform.duration.toFixed(2)} 秒</p>
                                <p><strong>波形点数量:</strong> {analysisResult.waveform.waveform.length}</p>

                                {/* 显示前几个波形点 */}
                                {analysisResult.waveform.waveform.length > 0 && (
                                    <div className="mt-2">
                                        <p className="text-sm text-gray-600 mb-1">前5个波形点:</p>
                                        <div className="text-xs space-y-1">
                                            {analysisResult.waveform.waveform.slice(0, 5).map((point, index) => (
                                                <div key={index} className="flex justify-between">
                                                    <span>时间: {point.timestamp.toFixed(3)}s</span>
                                                    <span>振幅: {point.amplitude.toFixed(4)}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
