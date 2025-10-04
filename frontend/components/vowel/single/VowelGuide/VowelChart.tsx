// VowelChart.tsx - 元音位置图组件
'use client';

import { VowelData, UserRecordingAnalysis } from '../types';

interface VowelChartProps {
    selectedVowel?: VowelData;
    userAnalysis?: UserRecordingAnalysis;
    width?: number;
    height?: number;
}

export default function VowelChart({ selectedVowel, userAnalysis, width = 500, height = 350 }: VowelChartProps) {
    // 计算目标元音位置
    const getTargetPosition = (vowel: VowelData) => {
        // 前后位置：0-100% 映射到图表（0%是前部，100%是后部）
        const frontness = vowel.tonguePosition.frontness;
        // 高低位置：0-100% 映射到图表（0%是高部，100%是低部）
        const vowelHeight = vowel.tonguePosition.height;

        // 图表坐标系统
        const startX = width * 0.15;  // 左边界
        const endX = width * 0.85;    // 右边界
        const topY = height * 0.85;    // 上边界(SVG坐标系中的底部)
        const bottomY = height * 0.15; // 下边界(SVG坐标系中的顶部)

        // 计算坐标
        const x = startX + (frontness / 100) * (endX - startX);
        // 反转Y轴方向，因为SVG坐标系Y轴向下，而元音高度向上
        const y = bottomY + (vowelHeight / 100) * (topY - bottomY);

        return { x, y };
    };

    // 基于F1/F2值计算用户发音位置
    const getUserPosition = (userAnalysis: UserRecordingAnalysis) => {
        const startX = width * 0.15;
        const endX = width * 0.85;
        const topY = height * 0.85;    // 上边界(SVG坐标系中的底部)
        const bottomY = height * 0.15;  // 下边界(SVG坐标系中的顶部)

        // F1范围: 200-1000 Hz
        // F2范围: 600-2800 Hz
        const f1Percent = Math.max(0, Math.min(100, ((userAnalysis.f1 - 200) / 800) * 100));
        const f2Percent = Math.max(0, Math.min(100, ((userAnalysis.f2 - 600) / 2200) * 100));

        // F2映射到前后位置（F2高=前=低百分比）
        const userFrontness = 100 - f2Percent;
        // F1映射到高低位置（F1低=高=低百分比）
        const userHeight = f1Percent;

        const x = startX + (userFrontness / 100) * (endX - startX);
        // 反转Y轴方向
        const y = bottomY + (userHeight / 100) * (topY - bottomY);

        return { x, y };
    };

    return (
        <div className="w-full">
            <div className="relative">
                <svg width={width} height={height} className="border border-gray-200 rounded-lg bg-white">
                    {/* 网格线 */}
                    <g>
                        {/* 垂直网格线 */}
                        {[0, 25, 50, 75, 100].map((percent) => (
                            <line
                                key={`v-${percent}`}
                                x1={width * 0.15 + (width * 0.7 * percent) / 100}
                                y1={height * 0.15}
                                x2={width * 0.15 + (width * 0.7 * percent) / 100}
                                y2={height * 0.85}
                                stroke="#e5e7eb"
                                strokeWidth="1"
                            />
                        ))}
                        {/* 水平网格线 */}
                        {[0, 25, 50, 75, 100].map((percent) => (
                            <line
                                key={`h-${percent}`}
                                x1={width * 0.15}
                                y1={height * 0.15 + (height * 0.7 * percent) / 100}
                                x2={width * 0.85}
                                y2={height * 0.15 + (height * 0.7 * percent) / 100}
                                stroke="#e5e7eb"
                                strokeWidth="1"
                            />
                        ))}
                    </g>

                    {/* 目标元音位置 */}
                    {selectedVowel && (
                        <g>
                            <circle
                                cx={getTargetPosition(selectedVowel).x}
                                cy={getTargetPosition(selectedVowel).y}
                                r="8"
                                fill="#10b981"
                                stroke="#059669"
                                strokeWidth="3"
                                className="drop-shadow-lg"
                            />
                            <text
                                x={getTargetPosition(selectedVowel).x}
                                y={getTargetPosition(selectedVowel).y - 20}
                                textAnchor="middle"
                                className="text-sm fill-green-700 font-bold"
                            >
                                目标 {selectedVowel.symbol}
                            </text>
                        </g>
                    )}

                    {/* 用户发音位置 */}
                    {userAnalysis && (
                        <g>
                            <circle
                                cx={getUserPosition(userAnalysis).x}
                                cy={getUserPosition(userAnalysis).y}
                                r="8"
                                fill="#ef4444"
                                stroke="#dc2626"
                                strokeWidth="3"
                                className="drop-shadow-lg animate-pulse"
                            />
                            <text
                                x={getUserPosition(userAnalysis).x}
                                y={getUserPosition(userAnalysis).y - 20}
                                textAnchor="middle"
                                className="text-sm fill-red-700 font-bold"
                            >
                                您的发音
                            </text>
                            <text
                                x={getUserPosition(userAnalysis).x}
                                y={getUserPosition(userAnalysis).y + 15}
                                textAnchor="middle"
                                className="text-xs fill-red-600 font-medium"
                            >
                                F1:{Math.round(userAnalysis.f1)} F2:{Math.round(userAnalysis.f2)}
                            </text>
                        </g>
                    )}

                    {/* 坐标轴标注 */}
                    <g>
                        {/* 前后标注 */}
                        <text x={width * 0.15} y={height - 10} textAnchor="middle" className="text-sm fill-gray-500 font-medium">
                            前
                        </text>
                        <text x={width * 0.85} y={height - 10} textAnchor="middle" className="text-sm fill-gray-500 font-medium">
                            后
                        </text>
                        {/* 高低标注 */}
                        <text x={10} y={height * 0.15} textAnchor="middle" className="text-sm fill-gray-500 font-medium">
                            高
                        </text>
                        <text x={10} y={height * 0.85} textAnchor="middle" className="text-sm fill-gray-500 font-medium">
                            低
                        </text>
                    </g>
                </svg>
            </div>
        </div>
    );
}
