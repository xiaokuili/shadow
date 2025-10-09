// 元音数据类型定义

export interface VowelData {
    id: string;
    symbol: string;
    name: string;
    description: string;
    // 舌位信息
    tonguePosition: {
        frontness: number; // 前后位置 0-100 (0=前, 100=后)
        height: number;    // 高低位置 0-100 (0=高, 100=低)
    };
    // F1/F2目标值 (Hz)
    targetF1: number;
    targetF2: number;
    // 中文发音提示
    chineseHint: string;
    // 发音技巧
    pronunciationTips: string[];
    // 发音相关
    pronunciation: {
        audioUrl?: string;        // 在线音频文件URL
        localAudioPath?: string;  // 本地音频文件路径
        speechText?: string;      // 语音合成备用文本
        isSupported: boolean;     // 是否支持发音
    };
}

// 用户录音分析结果
export interface UserRecordingAnalysis {
    f1: number;           // 用户录音的F1值 (Hz)
    f2: number;           // 用户录音的F2值 (Hz)
    confidence: number;   // 分析置信度 0-1
    timestamp: number;    // 录音时间戳
    duration: number;     // 录音时长 (ms)
}

// 发音质量评估
export interface PronunciationQuality {
    f1Accuracy: number;   // F1准确度 0-1
    f2Accuracy: number;   // F2准确度 0-1
    overallScore: number; // 总体评分 0-100
    feedback: string;     // 反馈建议
}

export const vowels: VowelData[] = [
    {
        id: 'iː',
        symbol: '/iː/',
        name: '长衣音',
        description: '微笑，舌位前且高',
        tonguePosition: { frontness: 5, height: 5 },
        targetF1: 270, targetF2: 2290,
        chineseHint: '微笑，舌尖轻触下齿',
        pronunciationTips: ['嘴角向两侧拉伸', '舌前部抬高', '保持微笑状态'],
        pronunciation: {
            audioUrl: 'https://www.phonetics.ucla.edu/course/chapter1/vowels/audio/i.wav',
            localAudioPath: '/audio/phonemes/iː.mp3',
            speechText: 'beat',
            isSupported: true
        }
    },
    {
        id: 'ɪ',
        symbol: '/ɪ/',
        name: '短衣音',
        description: '军训121，舌位前且高（需展示音标图对应位置）',
        tonguePosition: { frontness: 15, height: 10 },
        targetF1: 400, targetF2: 2000,
        chineseHint: '军训121，舌位稍低',
        pronunciationTips: ['舌位比/iː/稍低', '口腔稍放松', '发音短促'],
        pronunciation: {
            audioUrl: 'https://www.phonetics.ucla.edu/course/chapter1/vowels/audio/I.wav',
            localAudioPath: '/audio/phonemes/ɪ.mp3',
            speechText: 'bit',
            isSupported: true
        }
    },
    {
        id: 'ʊ',
        symbol: '/ʊ/',
        name: '短屋音',
        description: '舌位后且高，类似wu',
        tonguePosition: { frontness: 85, height: 15 },
        targetF1: 440, targetF2: 1020,
        chineseHint: '舌位后且高，类似wu',
        pronunciationTips: ['舌后部抬高', '双唇稍圆', '类似"屋"音'],
        pronunciation: {
            audioUrl: 'https://www.phonetics.ucla.edu/course/chapter1/vowels/audio/U.wav',
            localAudioPath: '/audio/phonemes/ʊ.mp3',
            speechText: 'book',
            isSupported: true
        }
    },
    {
        id: 'e',
        symbol: '/e/',
        name: '字母A音',
        description: '舌位前中，类似哎',
        tonguePosition: { frontness: 20, height: 30 },
        targetF1: 530, targetF2: 1840,
        chineseHint: '舌位前中，类似哎',
        pronunciationTips: ['舌前部稍低', '嘴角稍上扬', '类似"哎"音'],
        pronunciation: {
            audioUrl: 'https://www.phonetics.ucla.edu/course/chapter1/vowels/audio/e.wav',
            localAudioPath: '/audio/phonemes/e.mp3',
            speechText: 'bet',
            isSupported: true
        }
    },
    {
        id: 'ɝ',
        symbol: '/ɝ/',
        name: 'R音化元音',
        description: '舌位中中，类似饿（e）',
        tonguePosition: { frontness: 50, height: 40 },
        targetF1: 500, targetF2: 1500,
        chineseHint: '舌位中中，类似饿（e）',
        pronunciationTips: ['舌中部抬高', '舌尖卷起', '类似"饿"音'],
        pronunciation: {
            audioUrl: 'https://www.phonetics.ucla.edu/course/chapter1/vowels/audio/3.wav',
            localAudioPath: '/audio/phonemes/ɝ.mp3',
            speechText: 'bird',
            isSupported: true
        }
    },
    {
        id: 'ə',
        symbol: '/ə/',
        name: 'Schwa音',
        description: '中央元音，短饿（e），位置如/ɝ/',
        tonguePosition: { frontness: 50, height: 45 },
        targetF1: 500, targetF2: 1500,
        chineseHint: '中央元音，短饿（e）',
        pronunciationTips: ['舌位放松', '口腔中性', '发音短促'],
        pronunciation: {
            audioUrl: 'https://www.phonetics.ucla.edu/course/chapter1/vowels/audio/schwa.wav',
            localAudioPath: '/audio/phonemes/ə.mp3',
            speechText: 'about',
            isSupported: true
        }
    },
    {
        id: 'ʌ',
        symbol: '/ʌ/',
        name: '开口短A音',
        description: '舌位中中，类似a，与/ə/和/ɝ/位置相近',
        tonguePosition: { frontness: 50, height: 50 },
        targetF1: 640, targetF2: 1190,
        chineseHint: '舌位中中，类似a',
        pronunciationTips: ['舌位稍低', '口腔稍开', '类似"啊"音'],
        pronunciation: {
            audioUrl: 'https://www.phonetics.ucla.edu/course/chapter1/vowels/audio/v.wav',
            localAudioPath: '/audio/phonemes/ʌ.mp3',
            speechText: 'but',
            isSupported: true
        }
    },
    {
        id: 'ɔː',
        symbol: '/ɔː/',
        name: '长O音',
        description: '奥',
        tonguePosition: { frontness: 80, height: 40 },
        targetF1: 570, targetF2: 840,
        chineseHint: '奥',
        pronunciationTips: ['舌后部抬高', '双唇圆', '类似"奥"音'],
        pronunciation: {
            audioUrl: 'https://www.phonetics.ucla.edu/course/chapter1/vowels/audio/c.wav',
            localAudioPath: '/audio/phonemes/ɔː.mp3',
            speechText: 'caught',
            isSupported: true
        }
    },
    {
        id: 'æ',
        symbol: '/æ/',
        name: '美式短A音',
        description: '长大嘴巴短音，a，与/ʌ/对比',
        tonguePosition: { frontness: 25, height: 60 },
        targetF1: 660, targetF2: 1720,
        chineseHint: '长大嘴巴短音，a',
        pronunciationTips: ['嘴巴张大', '舌位低', '类似"啊"音'],
        pronunciation: {
            audioUrl: 'https://www.phonetics.ucla.edu/course/chapter1/vowels/audio/ae.wav',
            localAudioPath: '/audio/phonemes/æ.mp3',
            speechText: 'bat',
            isSupported: true
        }
    },
    {
        id: 'ɑː',
        symbol: '/ɑː/',
        name: '长A音',
        description: '口腔后舌根，嘴角不伸展',
        tonguePosition: { frontness: 90, height: 70 },
        targetF1: 730, targetF2: 1090,
        chineseHint: '口腔后舌根，嘴角不伸展',
        pronunciationTips: ['舌根压低', '口腔大开', '嘴角不伸展'],
        pronunciation: {
            audioUrl: 'https://www.phonetics.ucla.edu/course/chapter1/vowels/audio/a.wav',
            localAudioPath: '/audio/phonemes/ɑː.mp3',
            speechText: 'father',
            isSupported: true
        }
    },
    {
        id: 'ɒ',
        symbol: '/ɒ/',
        name: '英式短O音',
        description: '口腔后舌根，奥',
        tonguePosition: { frontness: 85, height: 65 },
        targetF1: 700, targetF2: 760,
        chineseHint: '口腔后舌根，奥',
        pronunciationTips: ['舌根压低', '双唇圆', '类似"奥"音'],
        pronunciation: {
            audioUrl: 'https://www.phonetics.ucla.edu/course/chapter1/vowels/audio/c.wav',
            localAudioPath: '/audio/phonemes/ɒ.mp3',
            speechText: 'hot',
            isSupported: true
        }
    },
];