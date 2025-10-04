// VowelGuide.tsx - 元音指导信息组件
// 展示当前元音的发音指导信息：符号、舌位、中文提示、目标F1/F2值，包含VowelChart

'use client';

import { VowelData, vowels } from '../types';
import VowelChart from './VowelChart';

interface VowelGuideProps {
    selectedVowelId?: string;
}

export default function VowelGuide({ selectedVowelId }: VowelGuideProps) {
    // 根据选中的元音ID找到对应的元音数据
    const selectedVowel = selectedVowelId
        ? vowels.find(vowel => vowel.id === selectedVowelId)
        : undefined;

    // 如果没有选中元音，显示提示信息
    if (!selectedVowel) {
        return (
            <div className="w-full bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-6">
                <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">选择元音开始训练</h3>
                    <p className="text-gray-600">请从上方列表中选择一个元音，查看详细的发音指导信息</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full space-y-6">
            {/* 元音基本信息卡片 */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-4">
                        {/* 元音符号 */}
                        <div className="text-4xl font-bold text-blue-600 bg-blue-50 rounded-lg p-3">
                            {selectedVowel.symbol}
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold text-gray-900">{selectedVowel.name}</h3>
                            <p className="text-gray-600">{selectedVowel.description}</p>
                        </div>
                    </div>

                    {/* 状态指示器 */}
                    <div className="flex items-center space-x-2 text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span>已选择</span>
                    </div>
                </div>

                {/* 中文发音提示 */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center space-x-2 mb-2">
                        <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                        <span className="font-medium text-yellow-800">中文发音提示</span>
                    </div>
                    <p className="text-yellow-700 text-lg font-medium">{selectedVowel.chineseHint}</p>
                </div>



                {/* 发音技巧 */}
                <div className="mt-6">
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center space-x-2">
                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <span>发音技巧</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {selectedVowel.pronunciationTips.map((tip, index) => (
                            <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                    <span className="text-sm text-blue-800">{tip}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* 口腔示意图 */}
            <VowelChart selectedVowel={selectedVowel} />
        </div>
    );
}
