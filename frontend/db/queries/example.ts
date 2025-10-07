// 数据库CRUD操作使用示例
// 这个文件展示了如何使用各种数据库操作

import {
    // 用户操作
    createUser,
    getUserById,
    getUserByEmail,
    updateUser,
    deleteUser,

    // 学习素材操作
    createMaterial,
    getMaterialById,
    getMaterialsByType,
    updateMaterial,
    deleteMaterial,

    // 练习对象操作
    createPractice,
    getPracticeById,
    getPracticesByMaterialId,
    updatePractice,
    deletePractice,

    // 元音训练会话操作
    createVowelTrainingSession,
    getVowelTrainingSessionById,
    getVowelTrainingSessionsByUserId,
    updateVowelTrainingSession,
    deleteVowelTrainingSession,

    // 元音掌握度操作
    createVowelMastery,
    getVowelMasteryByUserAndVowel,
    updateVowelMastery,
    getWeakVowelMasteryByUserId,

    // 转场模式掌握度操作
    createTransitionMastery,
    getTransitionMasteryByUserAndPattern,
    updateTransitionMastery,
    getWeakTransitionMasteryByUserId,

    // 单词掌握度操作
    createWordMastery,
    getWordMasteryByUserAndWord,
    updateWordMastery,
    getWeakWordMasteryByUserId,

    // 用户进度操作
    createUserProgress,
    getUserProgressByUserId,
    updateUserProgress,
    incrementUserStreak,
    resetUserStreak,

    // 音频分析缓存操作
    createAudioAnalysisCache,
    getAudioAnalysisCacheByHash,
    updateAudioAnalysisCache,
    deleteExpiredAudioAnalysisCache,
    isAudioAnalysisCacheValid,
} from './index';

// 使用示例函数
export async function exampleUsage() {
    try {
        // 1. 创建用户
        const user = await createUser({
            id: 'user_001',
            name: '张三',
            email: 'zhangsan@example.com',
            avatar: 'https://example.com/avatar.jpg'
        });
        console.log('创建用户:', user);

        // 2. 获取用户信息
        const foundUser = await getUserById('user_001');
        console.log('获取用户:', foundUser);

        // 3. 创建学习素材
        const material = await createMaterial({
            id: 'youtube_001',
            title: '英语发音教程',
            type: 'youtube',
            lang: 'en',
            directory: '/sources/youtube_001',
            videoFile: 'tutorial.mp4',
            transcriptFiles: JSON.stringify(['tutorial.en.srt'])
        });
        console.log('创建素材:', material);

        // 4. 创建练习对象
        const practice = await createPractice({
            id: 'practice_001',
            materialId: 'youtube_001',
            sentenceIndex: 0,
            readings: JSON.stringify([])
        });
        console.log('创建练习:', practice);

        // 5. 创建元音训练会话
        const session = await createVowelTrainingSession({
            id: 'session_001',
            userId: 'user_001',
            mode: 'isolated',
            targetVowel: '/iː/',
            audioUrl: 'https://example.com/audio.wav',
            analysisResult: JSON.stringify({ f1: 300, f2: 2000, accuracy: 85, confidence: 0.9 })
        });
        console.log('创建训练会话:', session);

        // 6. 创建元音掌握度记录
        const vowelMastery = await createVowelMastery({
            id: 'user_001-/iː/',
            userId: 'user_001',
            vowel: '/iː/',
            masteryLevel: 75,
            totalSessions: 10,
            successfulSessions: 8,
            averageAccuracy: 82,
            bestAccuracy: 95
        });
        console.log('创建元音掌握度:', vowelMastery);

        // 7. 更新用户进度
        await incrementUserStreak('user_001');
        const progress = await getUserProgressByUserId('user_001');
        console.log('用户进度:', progress);

        // 8. 创建音频分析缓存
        const cache = await createAudioAnalysisCache({
            id: 'cache_001',
            audioHash: 'abc123def456',
            analysisResult: JSON.stringify({ f1: 300, f2: 2000 }),
            processingTime: 1500,
            expiresAt: Date.now() + 24 * 60 * 60 * 1000 // 24小时后过期
        });
        console.log('创建缓存:', cache);

        // 9. 查询需要重点练习的元音
        const weakVowels = await getWeakVowelMasteryByUserId('user_001', 70, 5);
        console.log('需要重点练习的元音:', weakVowels);

        // 10. 清理过期缓存
        const deletedCache = await deleteExpiredAudioAnalysisCache();
        console.log('清理的过期缓存:', deletedCache);

    } catch (error) {
        console.error('操作失败:', error);
    }
}

// 批量操作示例
export async function batchOperationsExample() {
    try {
        // 批量创建用户
        const users = [
            { id: 'user_002', name: '李四', email: 'lisi@example.com' },
            { id: 'user_003', name: '王五', email: 'wangwu@example.com' }
        ];

        for (const userData of users) {
            await createUser(userData);
        }
        console.log('批量创建用户完成');

        // 批量查询用户训练会话
        const sessions = await getVowelTrainingSessionsByUserId('user_001', 50, 0);
        console.log('用户训练会话:', sessions);

        // 批量更新掌握度
        const vowels = ['/iː/', '/e/', '/æ/', '/ɑː/', '/ɔː/'];
        for (const vowel of vowels) {
            const masteryId = `user_001-${vowel}`;
            await createVowelMastery({
                id: masteryId,
                userId: 'user_001',
                vowel: vowel,
                masteryLevel: Math.floor(Math.random() * 100),
                totalSessions: Math.floor(Math.random() * 20),
                successfulSessions: Math.floor(Math.random() * 15)
            });
        }
        console.log('批量创建元音掌握度完成');

    } catch (error) {
        console.error('批量操作失败:', error);
    }
}

// 统计分析示例
export async function analyticsExample() {
    try {
        // 获取用户统计信息
        const userCount = await getUserCount();
        console.log('用户总数:', userCount);

        // 获取用户平均掌握度
        const avgMastery = await getAverageVowelMasteryByUserId('user_001');
        console.log('用户平均掌握度:', avgMastery);

        // 获取用户连续训练天数
        const progress = await getUserProgressByUserId('user_001');
        console.log('当前连续训练天数:', progress?.currentStreak);
        console.log('最长连续训练天数:', progress?.longestStreak);

        // 获取缓存统计
        const cacheCount = await getAudioAnalysisCacheCount();
        const validCacheCount = await getValidAudioAnalysisCacheCount();
        console.log('缓存总数:', cacheCount);
        console.log('有效缓存数:', validCacheCount);

    } catch (error) {
        console.error('统计分析失败:', error);
    }
}
