// VowelAudioPlayer.tsx - 元音音频播放组件
// 提供简单的音频播放功能，播放标准音标发音

'use client';

import React, { useState, useRef } from 'react';

interface VowelAudioPlayerProps {
    vowelId: string;
    className?: string;
}

// 在线音频源配置
const AUDIO_SOURCES = {
    // 使用免费的在线TTS服务
    responsiveVoiceUrl: 'https://code.responsivevoice.org/getvoice.php',
    // 备用方案：使用预录制的在线音频文件
    cdnUrl: 'https://cdn.jsdelivr.net/gh/your-repo/audio/vowels/',
    // 本地备用方案
    localUrl: '/audio/vowels/'
};

export default function VowelAudioPlayer({ vowelId, className = '' }: VowelAudioPlayerProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const audioRef = useRef<HTMLAudioElement>(null);
    const speechSynthesisRef = useRef<SpeechSynthesisUtterance | null>(null);

    // 获取音频URL的函数
    const getAudioUrl = (vowelId: string): string => {
        const vowelText = getVowelText(vowelId);

        // 方案1: 使用 ResponsiveVoice TTS (免费)
        return `${AUDIO_SOURCES.responsiveVoiceUrl}?t=${encodeURIComponent(vowelText)}&tl=en&sv=&vn=&pitch=0.5&rate=0.5&vol=1`;
    };

    // 将音标ID转换为可读文本
    const getVowelText = (vowelId: string): string => {
        const vowelMap: { [key: string]: string } = {
            'i': 'ee',
            'ɪ': 'ih',
            'e': 'eh',
            'æ': 'ah',
            'ɑ': 'ah',
            'ɔ': 'aw',
            'o': 'oh',
            'ʊ': 'oo',
            'u': 'oo',
            'ʌ': 'uh',
            'ə': 'uh',
            'ɜ': 'er',
            'aɪ': 'eye',
            'aʊ': 'ow',
            'ɔɪ': 'oy',
            'eɪ': 'ay',
            'oʊ': 'oh',
            'ɪə': 'ear',
            'eə': 'air',
            'ʊə': 'oor'
        };
        return vowelMap[vowelId] || vowelId;
    };

    const handlePlay = async () => {
        try {
            setIsLoading(true);

            // 如果正在播放，先停止
            if (isPlaying) {
                if (speechSynthesisRef.current) {
                    speechSynthesis.cancel();
                }
                setIsPlaying(false);
                return;
            }

            // 使用 Web Speech API 播放音频
            const vowelText = getVowelText(vowelId);
            console.log('播放音标:', vowelId, '对应文本:', vowelText);

            const utterance = new SpeechSynthesisUtterance(vowelText);
            utterance.lang = 'en-US';
            utterance.rate = 0.7;
            utterance.pitch = 1;
            utterance.volume = 1;

            utterance.onstart = () => {
                setIsPlaying(true);
                setIsLoading(false);
            };

            utterance.onend = () => {
                setIsPlaying(false);
            };

            utterance.onerror = (event) => {
                console.error('语音合成失败:', event);
                setIsPlaying(false);
                setIsLoading(false);
                alert('语音播放失败，请检查浏览器是否支持语音合成功能');
            };

            speechSynthesisRef.current = utterance;
            speechSynthesis.speak(utterance);

        } catch (error) {
            console.error('音频播放失败:', error);
            setIsPlaying(false);
            setIsLoading(false);
            alert('音频播放失败，请检查浏览器是否支持语音合成功能');
        }
    };

    // 组件卸载时清理语音合成
    React.useEffect(() => {
        return () => {
            if (speechSynthesisRef.current) {
                speechSynthesis.cancel();
            }
        };
    }, []);

    return (
        <div className={`inline-flex items-center ${className}`}>
            <button
                onClick={handlePlay}
                disabled={isLoading}
                className={`
                    p-2 rounded-full transition-all duration-200
                    ${isPlaying
                        ? 'bg-red-100 hover:bg-red-200 text-red-600'
                        : 'bg-blue-100 hover:bg-blue-200 text-blue-600'
                    }
                    ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                    hover:scale-105 active:scale-95
                `}
                title={isPlaying ? '停止播放' : '播放发音'}
            >
                {isLoading ? (
                    <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                ) : isPlaying ? (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M5 4a1 1 0 00-1 1v10a1 1 0 001 1h2a1 1 0 001-1V5a1 1 0 00-1-1H5zM11 4a1 1 0 00-1 1v10a1 1 0 001 1h2a1 1 0 001-1V5a1 1 0 00-1-1h-2z" />
                    </svg>
                ) : (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M8 5v10l8-5-8-5z" />
                    </svg>
                )}
            </button>
        </div>
    );
}
