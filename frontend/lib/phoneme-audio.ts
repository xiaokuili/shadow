// phoneme-audio.ts - 音标发音服务
// 提供准确的音标发音功能

import { VowelData } from './types';
import { vowels } from './Vowels';

export interface PhonemeAudioService {
    playPhoneme(phoneme: string): Promise<void>;
    isSupported(phoneme: string): boolean;
    getVowelData(phoneme: string): VowelData | undefined;
}

// 从vowels数据中获取音标信息
const getVowelData = (phoneme: string): VowelData | undefined => {
    return vowels.find(vowel => vowel.id === phoneme);
};

class PhonemeAudioServiceImpl implements PhonemeAudioService {
    private audioCache: Map<string, HTMLAudioElement> = new Map();

    async playPhoneme(phoneme: string): Promise<void> {
        const vowelData = this.getVowelData(phoneme);
        if (!vowelData || !vowelData.pronunciation.isSupported) {
            throw new Error(`不支持的音标: ${phoneme}`);
        }

        try {
            // 首先尝试在线音频源
            if (vowelData.pronunciation.audioUrl) {
                await this.playFromUrl(vowelData.pronunciation.audioUrl);
            } else if (vowelData.pronunciation.localAudioPath) {
                // 尝试本地音频
                await this.playFromUrl(vowelData.pronunciation.localAudioPath);
            } else {
                throw new Error('没有可用的音频源');
            }
        } catch (error) {
            console.warn(`音频播放失败，尝试语音合成: ${error}`);
            // 最后回退到语音合成
            await this.playWithSpeechSynthesis(vowelData);
        }
    }

    private async playFromUrl(url: string): Promise<void> {
        return new Promise((resolve, reject) => {
            let audio = this.audioCache.get(url);

            if (!audio) {
                audio = new Audio(url);
                audio.preload = 'auto';
                this.audioCache.set(url, audio);
            }

            audio.onloadeddata = () => {
                audio.play().then(resolve).catch(reject);
            };

            audio.onerror = () => {
                reject(new Error(`音频加载失败: ${url}`));
            };

            // 如果音频已经加载过，直接播放
            if (audio.readyState >= 2) {
                audio.play().then(resolve).catch(reject);
            }
        });
    }

    private async playWithSpeechSynthesis(vowelData: VowelData): Promise<void> {
        return new Promise((resolve, reject) => {
            const text = vowelData.pronunciation.speechText || vowelData.name;
            const utterance = new SpeechSynthesisUtterance(text);

            // 尝试使用更准确的语音
            const voices = speechSynthesis.getVoices();
            const englishVoice = voices.find(voice =>
                voice.lang.startsWith('en') &&
                (voice.name.includes('Google') || voice.name.includes('Microsoft'))
            );

            if (englishVoice) {
                utterance.voice = englishVoice;
            }

            utterance.lang = 'en-US';
            utterance.rate = 0.6;
            utterance.pitch = 1;
            utterance.volume = 1;

            utterance.onend = () => resolve();
            utterance.onerror = (event) => reject(new Error(`语音合成失败: ${event.error}`));

            speechSynthesis.speak(utterance);
        });
    }

    isSupported(phoneme: string): boolean {
        const vowelData = this.getVowelData(phoneme);
        return vowelData?.pronunciation.isSupported || false;
    }

    getVowelData(phoneme: string): VowelData | undefined {
        return getVowelData(phoneme);
    }

    // 清理缓存
    cleanup(): void {
        this.audioCache.forEach(audio => {
            audio.pause();
            audio.src = '';
        });
        this.audioCache.clear();
    }
}

// 导出单例实例
export const phonemeAudioService = new PhonemeAudioServiceImpl();

// 导出类型和实现类
export { PhonemeAudioServiceImpl };
