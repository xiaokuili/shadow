// VowelChart.tsx - 口腔侧面示意图组件
// 绘制口腔侧面轮廓和舌位示意图，提供直观的发音指导

'use client';

import { VowelData, UserRecordingAnalysis } from '../types';

interface VowelChartProps {
    selectedVowel?: VowelData;
    userAnalysis?: UserRecordingAnalysis;
    width?: number;
    height?: number;
}

export default function VowelChart({ selectedVowel, userAnalysis, width = 500, height = 350 }: VowelChartProps) {
    // 计算舌位在口腔侧面图中的位置
    const getTonguePosition = (vowel: VowelData) => {
        // 前后位置：0-100% 映射到口腔前后（0%是口腔前部，100%是口腔后部）
        const frontness = vowel.tonguePosition.frontness;
        // 高低位置：0-100% 映射到口腔高低（0%是口腔顶部，100%是口腔底部）
        const height = vowel.tonguePosition.height;

        // 口腔侧面图的坐标系统
        const mouthStartX = width * 0.15; // 口腔前部
        const mouthEndX = width * 0.85;   // 口腔后部
        const mouthTopY = height * 0.2;   // 口腔顶部
        const mouthBottomY = height * 0.8; // 口腔底部

        // 舌位坐标
        const tongueX = mouthStartX + (frontness / 100) * (mouthEndX - mouthStartX);
        const tongueY = mouthTopY + (height / 100) * (mouthBottomY - mouthTopY);

        return { x: tongueX, y: tongueY };
    };

    // 计算F1/F2在图表中的位置
    const getF1F2Position = (f1: number, f2: number) => {
        // F1范围: 200-800Hz, F2范围: 800-2500Hz
        // 映射到图表坐标系统
        const f1Min = 200, f1Max = 800;
        const f2Min = 800, f2Max = 2500;

        const x = width * 0.1 + ((f2 - f2Min) / (f2Max - f2Min)) * (width * 0.8);
        const y = height * 0.1 + ((f1 - f1Min) / (f1Max - f1Min)) * (height * 0.8);

        return { x, y };
    };

    return (
        <div className="w-full space-y-6">
            {/* 口腔侧面示意图 */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="mb-4">
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">口腔侧面示意图</h4>
                    <p className="text-sm text-gray-600">观察舌位在口腔中的实际位置，模仿发音</p>
                </div>

                <div className="relative">
                    <svg width={width} height={height} className="border border-gray-100 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50">
                        {/* 口腔侧面轮廓 */}
                        <g>
                            {/* 口腔外轮廓 - 侧面视图 */}
                            <path
                                d={`M ${width * 0.15} ${height * 0.2} 
                                Q ${width * 0.3} ${height * 0.15} ${width * 0.5} ${height * 0.2}
                                Q ${width * 0.7} ${height * 0.25} ${width * 0.85} ${height * 0.3}
                                Q ${width * 0.9} ${height * 0.5} ${width * 0.85} ${height * 0.7}
                                Q ${width * 0.8} ${height * 0.8} ${width * 0.6} ${height * 0.85}
                                Q ${width * 0.4} ${height * 0.8} ${width * 0.2} ${height * 0.75}
                                Q ${width * 0.1} ${height * 0.5} ${width * 0.15} ${height * 0.2} Z`}
                                fill="rgba(255,255,255,0.8)"
                                stroke="#374151"
                                strokeWidth="3"
                                className="drop-shadow-sm"
                            />

                            {/* 上颚线 */}
                            <path
                                d={`M ${width * 0.2} ${height * 0.25} 
                                Q ${width * 0.4} ${height * 0.2} ${width * 0.6} ${height * 0.22}
                                Q ${width * 0.8} ${height * 0.25} ${width * 0.85} ${height * 0.3}`}
                                fill="none"
                                stroke="#6b7280"
                                strokeWidth="2"
                                strokeDasharray="3,3"
                            />

                            {/* 下颚线 */}
                            <path
                                d={`M ${width * 0.2} ${height * 0.75} 
                                Q ${width * 0.4} ${height * 0.8} ${width * 0.6} ${height * 0.78}
                                Q ${width * 0.8} ${height * 0.75} ${width * 0.85} ${height * 0.7}`}
                                fill="none"
                                stroke="#6b7280"
                                strokeWidth="2"
                                strokeDasharray="3,3"
                            />

                            {/* 牙齿示意 */}
                            <g>
                                {/* 上门牙 */}
                                <rect x={width * 0.25} y={height * 0.2} width="8" height="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" rx="2" />
                                <rect x={width * 0.35} y={height * 0.2} width="8" height="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" rx="2" />
                                <rect x={width * 0.45} y={height * 0.2} width="8" height="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" rx="2" />

                                {/* 下门牙 */}
                                <rect x={width * 0.25} y={height * 0.74} width="8" height="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" rx="2" />
                                <rect x={width * 0.35} y={height * 0.74} width="8" height="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" rx="2" />
                                <rect x={width * 0.45} y={height * 0.74} width="8" height="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" rx="2" />
                            </g>

                            {/* 软腭 */}
                            <path
                                d={`M ${width * 0.7} ${height * 0.3} 
                                Q ${width * 0.75} ${height * 0.35} ${width * 0.8} ${height * 0.4}
                                Q ${width * 0.82} ${height * 0.5} ${width * 0.8} ${height * 0.6}`}
                                fill="none"
                                stroke="#8b5cf6"
                                strokeWidth="2"
                                strokeDasharray="2,2"
                            />
                        </g>

                        {/* 舌位指示器 */}
                        {selectedVowel && (
                            <g>
                                {/* 舌头轮廓 */}
                                <ellipse
                                    cx={getTonguePosition(selectedVowel).x}
                                    cy={getTonguePosition(selectedVowel).y}
                                    rx="25"
                                    ry="15"
                                    fill="rgba(251, 146, 60, 0.3)"
                                    stroke="rgba(251, 146, 60, 0.6)"
                                    strokeWidth="2"
                                    className="animate-pulse"
                                />

                                {/* 舌位指示点 */}
                                <circle
                                    cx={getTonguePosition(selectedVowel).x}
                                    cy={getTonguePosition(selectedVowel).y}
                                    r="6"
                                    fill="#fb923c"
                                    stroke="#ea580c"
                                    strokeWidth="2"
                                    className="drop-shadow-lg"
                                />

                                {/* 脉动效果 */}
                                <circle
                                    cx={getTonguePosition(selectedVowel).x}
                                    cy={getTonguePosition(selectedVowel).y}
                                    r="12"
                                    fill="none"
                                    stroke="#fb923c"
                                    strokeWidth="2"
                                    strokeDasharray="3,3"
                                    className="animate-ping"
                                />

                                {/* 元音符号标签 */}
                                <text
                                    x={getTonguePosition(selectedVowel).x}
                                    y={getTonguePosition(selectedVowel).y - 30}
                                    textAnchor="middle"
                                    className="text-xl fill-orange-700 font-bold drop-shadow-sm"
                                >
                                    {selectedVowel.symbol}
                                </text>

                                {/* 位置描述 */}
                                <text
                                    x={getTonguePosition(selectedVowel).x}
                                    y={getTonguePosition(selectedVowel).y + 40}
                                    textAnchor="middle"
                                    className="text-sm fill-gray-600 font-medium"
                                >
                                    {selectedVowel.tonguePosition.frontness < 30 ? '前' :
                                        selectedVowel.tonguePosition.frontness < 70 ? '中' : '后'}
                                    {selectedVowel.tonguePosition.height < 30 ? '高' :
                                        selectedVowel.tonguePosition.height < 70 ? '中' : '低'}
                                </text>
                            </g>
                        )}

                        {/* 口腔标注 */}
                        <g>
                            {/* 前部标注 */}
                            <text x={width * 0.1} y={height / 2 + 5} textAnchor="middle" className="text-sm fill-gray-500 font-medium">
                                前
                            </text>
                            <line x1={width * 0.05} y1={height / 2} x2={width * 0.15} y2={height / 2} stroke="#9ca3af" strokeWidth="2" markerEnd="url(#arrowhead)" />

                            {/* 后部标注 */}
                            <text x={width * 0.9} y={height / 2 + 5} textAnchor="middle" className="text-sm fill-gray-500 font-medium">
                                后
                            </text>
                            <line x1={width * 0.85} y1={height / 2} x2={width * 0.95} y2={height / 2} stroke="#9ca3af" strokeWidth="2" markerEnd="url(#arrowhead)" />

                            {/* 高部标注 */}
                            <text x={width / 2} y={height * 0.1} textAnchor="middle" className="text-sm fill-gray-500 font-medium">
                                高
                            </text>
                            <line x1={width / 2} y1={height * 0.05} x2={width / 2} y2={height * 0.15} stroke="#9ca3af" strokeWidth="2" markerEnd="url(#arrowhead)" />

                            {/* 低部标注 */}
                            <text x={width / 2} y={height * 0.95} textAnchor="middle" className="text-sm fill-gray-500 font-medium">
                                低
                            </text>
                            <line x1={width / 2} y1={height * 0.85} x2={width / 2} y2={height * 0.95} stroke="#9ca3af" strokeWidth="2" markerEnd="url(#arrowhead)" />
                        </g>

                        {/* 箭头标记定义 */}
                        <defs>
                            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                                <polygon points="0 0, 10 3.5, 0 7" fill="#9ca3af" />
                            </marker>
                        </defs>
                    </svg>

                    {/* 发音指导 */}
                    {selectedVowel && (
                        <div className="mt-4 bg-orange-50 border border-orange-200 rounded-lg p-4">
                            <div className="flex items-center space-x-2 mb-2">
                                <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                <span className="font-medium text-orange-800">发音要点</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-orange-700">
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                                    <span>舌位：{selectedVowel.tonguePosition.frontness < 30 ? '前' : selectedVowel.tonguePosition.frontness < 70 ? '中' : '后'}部</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                                    <span>高度：{selectedVowel.tonguePosition.height < 30 ? '高' : selectedVowel.tonguePosition.height < 70 ? '中' : '低'}位</span>
                                </div>
                            </div>
                            <div className="mt-2 text-xs text-orange-600">
                                💡 橙色区域表示舌头位置，观察舌头在口腔中的实际位置来调整发音
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* F1/F2 分析对比图 */}
            {selectedVowel && (
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="mb-4">
                        <h4 className="text-lg font-semibold text-gray-800 mb-2">F1/F2 频率分析对比</h4>
                        <p className="text-sm text-gray-600">对比目标值和您的发音频率</p>
                    </div>

                    <div className="relative">
                        <svg width={width} height={height} className="border border-gray-100 rounded-lg bg-gradient-to-r from-green-50 to-blue-50">
                            {/* 坐标轴 */}
                            <g>
                                {/* Y轴 (F1) */}
                                <line x1={width * 0.1} y1={height * 0.1} x2={width * 0.1} y2={height * 0.9} stroke="#374151" strokeWidth="2" />
                                {/* X轴 (F2) */}
                                <line x1={width * 0.1} y1={height * 0.9} x2={width * 0.9} y2={height * 0.9} stroke="#374151" strokeWidth="2" />

                                {/* Y轴刻度 (F1: 200-800Hz) */}
                                {[200, 400, 600, 800].map((f1, index) => {
                                    const y = height * 0.1 + (index / 3) * (height * 0.8);
                                    return (
                                        <g key={f1}>
                                            <line x1={width * 0.08} y1={y} x2={width * 0.1} y2={y} stroke="#6b7280" strokeWidth="1" />
                                            <text x={width * 0.05} y={y + 4} textAnchor="middle" className="text-xs fill-gray-600">{f1}</text>
                                        </g>
                                    );
                                })}

                                {/* X轴刻度 (F2: 800-2500Hz) */}
                                {[800, 1200, 1600, 2000, 2400].map((f2, index) => {
                                    const x = width * 0.1 + (index / 4) * (width * 0.8);
                                    return (
                                        <g key={f2}>
                                            <line x1={x} y1={height * 0.9} x2={x} y2={height * 0.92} stroke="#6b7280" strokeWidth="1" />
                                            <text x={x} y={height * 0.95} textAnchor="middle" className="text-xs fill-gray-600">{f2}</text>
                                        </g>
                                    );
                                })}
                            </g>

                            {/* 目标值点 */}
                            <g>
                                <circle
                                    cx={getF1F2Position(selectedVowel.targetF1, selectedVowel.targetF2).x}
                                    cy={getF1F2Position(selectedVowel.targetF1, selectedVowel.targetF2).y}
                                    r="8"
                                    fill="#3b82f6"
                                    stroke="#1d4ed8"
                                    strokeWidth="2"
                                    className="drop-shadow-lg"
                                />
                                <text
                                    x={getF1F2Position(selectedVowel.targetF1, selectedVowel.targetF2).x}
                                    y={getF1F2Position(selectedVowel.targetF1, selectedVowel.targetF2).y - 15}
                                    textAnchor="middle"
                                    className="text-sm fill-blue-700 font-semibold"
                                >
                                    目标
                                </text>
                            </g>

                            {/* 用户录音分析结果 */}
                            {userAnalysis && (
                                <g>
                                    <circle
                                        cx={getF1F2Position(userAnalysis.f1, userAnalysis.f2).x}
                                        cy={getF1F2Position(userAnalysis.f1, userAnalysis.f2).y}
                                        r="8"
                                        fill="#ef4444"
                                        stroke="#dc2626"
                                        strokeWidth="2"
                                        className="drop-shadow-lg animate-pulse"
                                    />
                                    <text
                                        x={getF1F2Position(userAnalysis.f1, userAnalysis.f2).x}
                                        y={getF1F2Position(userAnalysis.f1, userAnalysis.f2).y - 15}
                                        textAnchor="middle"
                                        className="text-sm fill-red-700 font-semibold"
                                    >
                                        您的发音
                                    </text>

                                    {/* 连接线显示偏差 */}
                                    <line
                                        x1={getF1F2Position(selectedVowel.targetF1, selectedVowel.targetF2).x}
                                        y1={getF1F2Position(selectedVowel.targetF1, selectedVowel.targetF2).y}
                                        x2={getF1F2Position(userAnalysis.f1, userAnalysis.f2).x}
                                        y2={getF1F2Position(userAnalysis.f1, userAnalysis.f2).y}
                                        stroke="#f59e0b"
                                        strokeWidth="2"
                                        strokeDasharray="5,5"
                                        className="animate-pulse"
                                    />
                                </g>
                            )}

                            {/* 图例 */}
                            <g>
                                <text x={width * 0.7} y={height * 0.2} className="text-sm fill-gray-700 font-medium">F1 (Hz)</text>
                                <text x={width * 0.5} y={height * 0.95} className="text-sm fill-gray-700 font-medium">F2 (Hz)</text>
                            </g>
                        </svg>

                        {/* 数值对比 */}
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <h5 className="font-medium text-blue-800 mb-2">目标值</h5>
                                <div className="space-y-1 text-sm text-blue-700">
                                    <div>F1: {selectedVowel.targetF1} Hz</div>
                                    <div>F2: {selectedVowel.targetF2} Hz</div>
                                </div>
                            </div>

                            {userAnalysis && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                    <h5 className="font-medium text-red-800 mb-2">您的发音</h5>
                                    <div className="space-y-1 text-sm text-red-700">
                                        <div>F1: {userAnalysis.f1.toFixed(0)} Hz</div>
                                        <div>F2: {userAnalysis.f2.toFixed(0)} Hz</div>
                                        <div className="text-xs text-red-600">置信度: {(userAnalysis.confidence * 100).toFixed(1)}%</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}