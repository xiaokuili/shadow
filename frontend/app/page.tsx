'use client'

import { useState } from "react";
import { vowels } from "@/lib/Vowels";
import { playPhoneme } from "@/lib/core/play-phoneme";
import { VowelData } from "@/lib/types";

export default function Home() {
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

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

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          英语元音发音练习
        </h1>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlayAudio(vowel);
                  }}
                  disabled={playingId === vowel.id}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${playingId === vowel.id
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                    }`}
                >
                  {playingId === vowel.id ? '播放中...' : '播放'}
                </button>
              </div>

              <p className="text-gray-700 text-sm mb-3">{vowel.description}</p>

              <div className="text-xs text-gray-500">
                <p className="mb-1">
                  <span className="font-medium">中文提示:</span> {vowel.chineseHint}
                </p>
                <p className="mb-1">
                  <span className="font-medium">示例单词:</span> {vowel.pronunciation.speechText}
                </p>
                <p>
                  <span className="font-medium">舌位:</span> 前后{vowel.tonguePosition.frontness}% 高低{vowel.tonguePosition.height}%
                </p>
              </div>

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