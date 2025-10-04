// VowelList.tsx - 元音列表组件
// 展示所有可供选择的元音，按照正确顺序并提供呼吸感的交互体验

'use client';

import { useState } from 'react';
import { cn } from "@/lib/utils";
import { vowels } from './vowel';

export interface VowelListProps {
    selectedVowel?: string;
    onSelectVowel?: (vowel: string) => void;
}



export function VowelList({ selectedVowel, onSelectVowel }: VowelListProps = {}) {
    const [localSelectedVowel, setLocalSelectedVowel] = useState<string>(selectedVowel || '');
    const currentSelectedVowel = selectedVowel || localSelectedVowel;

    const handleVowelSelect = (vowelId: string) => {
        if (onSelectVowel) {
            onSelectVowel(vowelId);
        } else {
            setLocalSelectedVowel(vowelId);
        }
    };

    return (
        <div className="w-full">
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">选择元音进行训练</h3>
                <p className="text-sm text-gray-600">点击元音开始单独发音练习</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {vowels.map((vowel, index) => {
                    const isSelected = currentSelectedVowel === vowel.id;

                    return (
                        <button
                            key={vowel.id}
                            onClick={() => handleVowelSelect(vowel.id)}
                            className={cn(
                                "group relative p-4 rounded-xl transition-all duration-300 ease-out",
                                "border-2 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
                                "bg-gradient-to-br shadow-sm hover:shadow-md",
                                isSelected
                                    ? "border-blue-500 bg-blue-50 text-blue-800 shadow-md"
                                    : "border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50 text-gray-700 hover:text-blue-700"
                            )}
                            style={{
                                animationDelay: `${index * 50}ms`,
                                animation: 'breatheIn 0.6s ease-out forwards'
                            }}
                            
                        >
                            {/* 呼吸动画效果 */}
                            <div className={cn(
                                "absolute inset-0 rounded-xl transition-all duration-300",
                                isSelected
                                    ? "bg-blue-200 opacity-20 animate-pulse"
                                    : "bg-blue-100 opacity-0 group-hover:opacity-10"
                            )} />

                            <div className="relative z-10">
                                {/* 元音符号 */}
                                <div className="text-2xl font-bold mb-1 tracking-wider">
                                    {vowel.symbol}
                                </div>

                                {/* 元音名称 */}
                                <div className="text-xs font-medium text-gray-600 group-hover:text-blue-600 mb-1">
                                    {vowel.name}
                                </div>

                                {/* 发音提示 */}
                                <div className="text-xs text-gray-500 leading-tight opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                    {vowel.description}
                                </div>
                            </div>

                            {/* 选中状态指示器 */}
                            {isSelected && (
                                <div className="absolute top-2 right-2">
                                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            <style jsx>{`
                @keyframes breatheIn {
                    0% {
                        opacity: 0;
                        transform: translateY(20px) scale(0.9);
                    }
                    100% {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }
            `}</style>
        </div>
    );
}
