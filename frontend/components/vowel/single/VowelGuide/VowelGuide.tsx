// VowelGuide.tsx - 元音指导信息组件
// 展示当前元音的发音指导信息：符号、舌位、中文提示、目标F1/F2值，包含VowelChart

'use client';

import { VowelData, vowels } from '../types';
import VowelChart from './VowelChart';
import VowelAudioPlayer from '../VowelAudioPlayer';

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
        <div className="w-full">
            {/* 并排布局：元音信息 + 口腔图 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* 左侧：紧凑的元音信息卡片 */}
                <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                    {/* 顶部信息行 */}
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                            <div className="flex items-center space-x-2">
                                <div className="text-3xl font-bold text-blue-600 bg-blue-50 rounded-md p-2">
                                    {selectedVowel.symbol}
                                </div>
                                <VowelAudioPlayer vowelId={selectedVowel.id} />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">{selectedVowel.name}</h3>
                                <p className="text-sm text-gray-600">{selectedVowel.description}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                            <span>已选择</span>
                        </div>
                    </div>

                    {/* 中文发音提示 - 紧凑版 */}
                    <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-3">
                        <div className="flex items-center space-x-2">
                            <span className="text-xs font-medium text-yellow-800">中文提示:</span>
                            <span className="text-yellow-700 font-medium">{selectedVowel.chineseHint}</span>
                        </div>
                    </div>

                    {/* 发音技巧 - 紧凑版 */}
                    <div>
                        <h4 className="text-sm font-medium text-gray-900 mb-2">发音技巧</h4>
                        <div className="space-y-2">
                            {selectedVowel.pronunciationTips.map((tip, index) => (
                                <div key={index} className="bg-blue-50 border border-blue-200 rounded-md p-2">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                                        <span className="text-xs text-blue-800">{tip}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 右侧：口腔示意图 */}
                <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                    <VowelChart selectedVowel={selectedVowel} />
                </div>
            </div>
        </div>
    );
}
