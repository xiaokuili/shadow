'use client';

import { useState } from 'react';
import { VowelStats, VowelList, VowelGuide, VowelFeedback } from "@/components/training/single";

export default function IsolatedTrainingPage() {
    const [selectedVowel, setSelectedVowel] = useState<string>('');

    const handleVowelSelect = (vowelId: string) => {
        setSelectedVowel(vowelId);
        console.log('选中元音:', vowelId);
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
        </div>
    );
}
