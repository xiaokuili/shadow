'use client';

import { useState } from 'react';
import { VowelStats, VowelList, VowelGuide, VowelFeedback } from "@/components/vowel/single";
import SpeakingSubmit, { AudioFeedback } from "@/components/shared/SpeakingSubmit";

export default function IsolatedTrainingPage() {
    const [selectedVowel, setSelectedVowel] = useState<string>('');
    const [feedback, setFeedback] = useState<AudioFeedback | null>(null);

    const handleVowelSelect = (vowelId: string) => {
        setSelectedVowel(vowelId);
        console.log('选中元音:', vowelId);
    };

    const handleFeedback = (feedbackData: AudioFeedback) => {
        setFeedback(feedbackData);
        console.log('收到反馈:', feedbackData);
    };

    const handleAnalysisComplete = () => {
        console.log('分析完成');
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
                onSetFeedback={handleFeedback}
                onAnalysisComplete={handleAnalysisComplete}
            />

            {/* 6. 反馈信息显示 */}
            {feedback && (
                <div className="p-4 bg-gray-100 rounded-lg">
                    <h4 className="font-medium mb-2">录音反馈</h4>
                    <p><strong>类型:</strong> {feedback.type}</p>
                    <p><strong>消息:</strong> {feedback.message}</p>
                    <p><strong>时间:</strong> {new Date(feedback.timestamp).toLocaleString()}</p>
                    {feedback.data && (
                        <p><strong>数据长度:</strong> {feedback.data.size || 'N/A'} bytes</p>
                    )}
                </div>
            )}
        </div>
    );
}
