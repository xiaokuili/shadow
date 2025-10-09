// play-phoneme.ts - 播放音标

import { vowels } from './Vowels';

// 播放用户点击的音标
export async function playPhoneme(phonemeId: string): Promise<void> {
    const vowel = vowels.find(v => v.id === phonemeId);
    if (!vowel) {
        throw new Error(`不支持的音标: ${phonemeId}`);
    }

    try {
        // 优先播放音频文件
        if (vowel.pronunciation.audioUrl) {
            const audio = new Audio(vowel.pronunciation.audioUrl);
            await audio.play();
        } else if (vowel.pronunciation.localAudioPath) {
            const audio = new Audio(vowel.pronunciation.localAudioPath);
            await audio.play();
        } else {
            // 回退到语音合成
            const utterance = new SpeechSynthesisUtterance(vowel.name);
            utterance.lang = 'en-US';
            utterance.rate = 0.6;
            speechSynthesis.speak(utterance);
        }
    } catch (error) {
        console.warn('音频播放失败:', error);
        // 最后的回退方案
        const utterance = new SpeechSynthesisUtterance(vowel.name);
        utterance.lang = 'en-US';
        utterance.rate = 0.6;
        speechSynthesis.speak(utterance);
    }
}
