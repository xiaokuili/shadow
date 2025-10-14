'use client'

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface WaveformPoint {
    amplitude: number;
    timestamp: number;
}

interface WaveformChartProps {
    waveformData: WaveformPoint[];
    duration: number;
    sampleRate: number;
}

export function WaveformChart({ waveformData, duration, sampleRate }: WaveformChartProps) {
    // 限制显示的数据点数量，避免图表过于密集
    const maxPoints = 500;
    let displayData = waveformData;

    if (waveformData.length > maxPoints) {
        const step = Math.ceil(waveformData.length / maxPoints);
        displayData = waveformData.filter((_, index) => index % step === 0);
    }

    // 格式化数据供图表使用
    const chartData = displayData.map((point, index) => ({
        time: point.timestamp,
        amplitude: point.amplitude,
        // 添加时间标签
        timeLabel: `${point.timestamp.toFixed(2)}s`
    }));

    // 自定义工具提示
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white p-2 border rounded shadow-lg">
                    <p className="text-sm font-medium">时间: {label}s</p>
                    <p className="text-sm text-blue-600">
                        振幅: {payload[0].value.toFixed(4)}
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="w-full h-64 bg-white rounded-lg border p-4">
            <div className="mb-2">
                <h3 className="text-sm font-medium text-gray-800">音频波形</h3>
                <p className="text-xs text-gray-600">
                    时长: {duration.toFixed(2)}s | 采样率: {sampleRate}Hz | 数据点: {waveformData.length}
                </p>
            </div>

            <ResponsiveContainer width="100%" height="100%">
                <LineChart
                    data={chartData}
                    margin={{
                        top: 5,
                        right: 30,
                        left: 20,
                        bottom: 5,
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                        dataKey="time"
                        type="number"
                        scale="linear"
                        domain={['dataMin', 'dataMax']}
                        tickFormatter={(value) => `${value.toFixed(1)}s`}
                        stroke="#666"
                        fontSize={12}
                    />
                    <YAxis
                        domain={['dataMin', 'dataMax']}
                        tickFormatter={(value) => value.toFixed(2)}
                        stroke="#666"
                        fontSize={12}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                        type="monotone"
                        dataKey="amplitude"
                        stroke="#3b82f6"
                        strokeWidth={1.5}
                        dot={false}
                        activeDot={{ r: 4, fill: '#3b82f6' }}
                    />
                </LineChart>
            </ResponsiveContainer>

            <div className="mt-2 text-xs text-gray-500">
                <div className="flex justify-between">
                    <span>振幅范围: {Math.min(...waveformData.map(p => p.amplitude)).toFixed(3)} ~ {Math.max(...waveformData.map(p => p.amplitude)).toFixed(3)}</span>
                    <span>平均振幅: {(waveformData.reduce((sum, p) => sum + Math.abs(p.amplitude), 0) / waveformData.length).toFixed(3)}</span>
                </div>
            </div>
        </div>
    );
}
