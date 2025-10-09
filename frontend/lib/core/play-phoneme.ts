// play-phoneme.ts - 播放音频

// 播放音频文件（支持URL和本地路径）
export async function playPhoneme(audioUrl: string): Promise<void> {
    try {
        const audio = new Audio(audioUrl);
        await audio.play();
    } catch (error) {
        console.warn('音频播放失败:', error);
        throw new Error(`无法播放音频: ${audioUrl}`);
    }
}
