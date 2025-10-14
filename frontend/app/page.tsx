'use client'

import { useState } from "react";
import { vowels } from "@/lib/Vowels";
import { playPhoneme } from "@/lib/core/play-phoneme";
import { VowelData } from "@/lib/types";
import { analyzeAudio } from "@/lib/audio-analysis";
import { analyzeF1F2Position, compareWithTarget } from "@/lib/f1f2-analysis";
import { WaveformChart } from "@/components/ui/WaveformChart";

export default function Home() {
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [analysisResults, setAnalysisResults] = useState<Record<string, any>>({});

  const handlePlayAudio = async (vowel: VowelData) => {
    try {
      setPlayingId(vowel.id);

      // 优先使用本地音频，如果没有则使用在线音频
      const audioUrl = vowel.pronunciation.localAudioPath || vowel.pronunciation.audioUrl;

      if (audioUrl) {
        await playPhoneme(audioUrl);
      } else {
        console.warn(`音标 ${vowel.symbol} 没有可用的音频文件`);
      }
    } catch (error) {
      console.error('播放音频失败:', error);
    } finally {
      setPlayingId(null);
    }
  };

  const handleAnalyzeAudio = async (vowel: VowelData) => {
    try {
      setAnalyzingId(vowel.id);

      // 获取本地音频文件
      const audioPath = vowel.pronunciation.localAudioPath;
      if (!audioPath) {
        throw new Error('没有可用的本地音频文件');
      }

      // 将本地路径转换为File对象
      const response = await fetch(audioPath);
      const audioBlob = await response.blob();
      const audioFile = new File([audioBlob], `${vowel.id}.mp3`, { type: 'audio/mpeg' });

      // 分析音频
      const result = await analyzeAudio.default(audioFile);

      setAnalysisResults(prev => ({
        ...prev,
        [vowel.id]: result
      }));

    } catch (error) {
      console.error('分析音频失败:', error);
      setAnalysisResults(prev => ({
        ...prev,
        [vowel.id]: { error: error instanceof Error ? error.message : '分析失败' }
      }));
    } finally {
      setAnalyzingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          英语元音发音练习
        </h1>

        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
          {vowels.map((vowel) => (
            <div
              key={vowel.id}
              className={`bg-white rounded-lg shadow-md p-6 cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 ${selectedMaterialId === vowel.id ? 'ring-2 ring-blue-500' : ''
                }`}
              onClick={() => setSelectedMaterialId(vowel.id)}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {vowel.symbol}
                  </h3>
                  <p className="text-sm text-gray-600">{vowel.name}</p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlayAudio(vowel);
                    }}
                    disabled={playingId === vowel.id}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${playingId === vowel.id
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-500 text-white hover:bg-blue-600'
                      }`}
                  >
                    {playingId === vowel.id ? '播放中...' : '播放'}
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAnalyzeAudio(vowel);
                    }}
                    disabled={analyzingId === vowel.id}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${analyzingId === vowel.id
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-green-500 text-white hover:bg-green-600'
                      }`}
                  >
                    {analyzingId === vowel.id ? '分析中...' : '分析'}
                  </button>
                </div>
              </div>

              <p className="text-gray-700 text-sm mb-3">{vowel.description}</p>

              <div className="text-xs text-gray-500">
                <p className="mb-1">
                  <span className="font-medium">中文提示:</span> {vowel.chineseHint}
                </p>
                <p className="mb-1">
                  <span className="font-medium">示例单词:</span> {vowel.pronunciation.speechText}
                </p>
                <p className="mb-1">
                  <span className="font-medium">舌位:</span> 前后{vowel.tonguePosition.frontness}% 高低{vowel.tonguePosition.height}%
                </p>
                <p className="mb-1">
                  <span className="font-medium">目标F1:</span> {vowel.targetF1}Hz <span className="font-medium">目标F2:</span> {vowel.targetF2}Hz
                </p>
              </div>

              {/* 分析结果显示 */}
              {analysisResults[vowel.id] && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  {analysisResults[vowel.id].error ? (
                    <div className="text-red-600 text-xs">
                      <span className="font-medium">分析失败:</span> {analysisResults[vowel.id].error}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {/* F1F2分析结果 */}
                      {analysisResults[vowel.id].f1f2 && (
                        <div className="bg-blue-50 p-3 rounded text-xs">
                          <div className="font-medium text-blue-800 mb-2">发音位置分析:</div>
                          {(() => {
                            try {
                              const positionAnalysis = analyzeF1F2Position(analysisResults[vowel.id].f1f2.frequencies);
                              const comparison = compareWithTarget(positionAnalysis, vowel.targetF1, vowel.targetF2);

                              return (
                                <div className="space-y-2">
                                  <div className="bg-white p-2 rounded border">
                                    <div className="font-medium text-gray-800 mb-1">当前发音位置:</div>
                                    <div className="text-gray-700">
                                      <div className="mb-1">
                                        <span className="font-medium">舌位:</span> {positionAnalysis.tongueHeight}{positionAnalysis.tongueFrontness}
                                      </div>
                                      <div className="mb-1">
                                        <span className="font-medium">唇形:</span> {positionAnalysis.lipRounding}
                                      </div>
                                      <div className="text-gray-600 text-xs">
                                        {positionAnalysis.description}
                                      </div>
                                    </div>
                                  </div>

                                  {comparison.suggestions.length > 0 && (
                                    <div className="bg-yellow-50 p-2 rounded border border-yellow-200">
                                      <div className="font-medium text-yellow-800 mb-1">改进建议:</div>
                                      <ul className="text-yellow-700 text-xs space-y-1">
                                        {comparison.suggestions.map((suggestion, index) => (
                                          <li key={index} className="flex items-start">
                                            <span className="text-yellow-600 mr-2">•</span>
                                            {suggestion}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}

                                  <div className="text-gray-600 text-xs">
                                    时长: {analysisResults[vowel.id].f1f2.duration.toFixed(2)}s | 采样率: {analysisResults[vowel.id].f1f2.sample_rate}Hz
                                  </div>
                                </div>
                              );
                            } catch (error) {
                              return (
                                <div className="text-red-600">
                                  位置分析失败: {error instanceof Error ? error.message : '未知错误'}
                                </div>
                              );
                            }
                          })()}
                        </div>
                      )}

                      {/* 波形分析结果 */}
                      {analysisResults[vowel.id].waveform && (
                        <div className="bg-green-50 p-3 rounded text-xs">
                          <div className="font-medium text-green-800 mb-2">音频波形分析:</div>
                          <div className="space-y-2">
                            <div className="bg-white p-2 rounded border">
                              <div className="text-gray-700">
                                <div className="mb-1">
                                  <span className="font-medium">音频质量:</span>
                                  {analysisResults[vowel.id].waveform.waveform.length > 1000 ? '良好' : '一般'}
                                </div>
                                <div className="mb-1">
                                  <span className="font-medium">信号强度:</span>
                                  {(() => {
                                    const avgAmplitude = analysisResults[vowel.id].waveform.waveform.reduce((sum: number, point: any) => sum + Math.abs(point.amplitude), 0) / analysisResults[vowel.id].waveform.waveform.length;
                                    if (avgAmplitude > 0.1) return '强';
                                    if (avgAmplitude > 0.05) return '中等';
                                    return '弱';
                                  })()}
                                </div>
                                <div className="text-gray-600 text-xs">
                                  时长: {analysisResults[vowel.id].waveform.duration.toFixed(2)}s | 采样率: {analysisResults[vowel.id].waveform.sample_rate}Hz
                                </div>
                              </div>
                            </div>

                            {/* 波形图表 */}
                            <WaveformChart
                              waveformData={analysisResults[vowel.id].waveform.waveform}
                              duration={analysisResults[vowel.id].waveform.duration}
                              sampleRate={analysisResults[vowel.id].waveform.sample_rate}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {selectedMaterialId === vowel.id && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">发音技巧:</h4>
                  <ul className="text-xs text-gray-600 space-y-1">
                    {vowel.pronunciationTips.map((tip, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-blue-500 mr-2">•</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}