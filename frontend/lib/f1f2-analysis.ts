/**
 * F1F2频率分析工具
 * 将频率数据转换为直观的发音位置描述
 */

export interface F1F2Point {
    f1: number;
    f2: number;
    timestamp: number;
}

export interface PositionDescription {
    tongueHeight: '高' | '中高' | '中' | '中低' | '低';
    tongueFrontness: '前' | '中前' | '中' | '中后' | '后';
    lipRounding: '圆唇' | '不圆唇';
    description: string;
}

/**
 * 根据F1频率判断舌位高低
 * F1越低，舌位越高
 */
function getTongueHeight(f1: number): '高' | '中高' | '中' | '中低' | '低' {
    if (f1 < 300) return '高';
    if (f1 < 500) return '中高';
    if (f1 < 700) return '中';
    if (f1 < 900) return '中低';
    return '低';
}

/**
 * 根据F2频率判断舌位前后
 * F2越高，舌位越前
 */
function getTongueFrontness(f2: number): '前' | '中前' | '中' | '中后' | '后' {
    if (f2 > 2000) return '前';
    if (f2 > 1500) return '中前';
    if (f2 > 1200) return '中';
    if (f2 > 900) return '中后';
    return '后';
}

/**
 * 根据F1和F2的关系判断唇形
 * 这是一个简化的判断，实际需要更复杂的分析
 */
function getLipRounding(f1: number, f2: number): '圆唇' | '不圆唇' {
    // 简化的判断：F2相对较低时可能是圆唇
    const f2f1Ratio = f2 / f1;
    return f2f1Ratio < 3 ? '圆唇' : '不圆唇';
}

/**
 * 生成位置描述
 */
function generateDescription(position: Omit<PositionDescription, 'description'>): string {
    const { tongueHeight, tongueFrontness, lipRounding } = position;

    let desc = `舌位${tongueHeight}${tongueFrontness}，${lipRounding}`;

    // 添加更详细的描述
    if (tongueHeight === '高' && tongueFrontness === '前') {
        desc += '。发音时舌头抬高并前移，口腔空间较小';
    } else if (tongueHeight === '低' && tongueFrontness === '后') {
        desc += '。发音时舌头放低并后移，口腔空间较大';
    } else if (tongueHeight === '中' && tongueFrontness === '中') {
        desc += '。发音时舌头处于中间位置，口腔空间适中';
    }

    return desc;
}

/**
 * 分析F1F2数据并返回位置描述
 */
export function analyzeF1F2Position(f1f2Data: F1F2Point[]): PositionDescription {
    if (f1f2Data.length === 0) {
        throw new Error('没有F1F2数据');
    }

    // 计算平均F1和F2
    const avgF1 = f1f2Data.reduce((sum, point) => sum + point.f1, 0) / f1f2Data.length;
    const avgF2 = f1f2Data.reduce((sum, point) => sum + point.f2, 0) / f1f2Data.length;

    const tongueHeight = getTongueHeight(avgF1);
    const tongueFrontness = getTongueFrontness(avgF2);
    const lipRounding = getLipRounding(avgF1, avgF2);

    const description = generateDescription({
        tongueHeight,
        tongueFrontness,
        lipRounding
    });

    return {
        tongueHeight,
        tongueFrontness,
        lipRounding,
        description
    };
}

/**
 * 比较实际发音与目标发音的差异
 */
export function compareWithTarget(
    actual: PositionDescription,
    targetF1: number,
    targetF2: number
): {
    f1Difference: number;
    f2Difference: number;
    suggestions: string[];
} {
    // 将目标频率转换为位置描述
    const targetPosition = analyzeF1F2Position([{ f1: targetF1, f2: targetF2, timestamp: 0 }]);

    const suggestions: string[] = [];

    // 比较舌位高低
    if (actual.tongueHeight !== targetPosition.tongueHeight) {
        if (actual.tongueHeight === '高' && targetPosition.tongueHeight === '低') {
            suggestions.push('需要降低舌位，让舌头更靠近下颚');
        } else if (actual.tongueHeight === '低' && targetPosition.tongueHeight === '高') {
            suggestions.push('需要抬高舌位，让舌头更靠近上颚');
        }
    }

    // 比较舌位前后
    if (actual.tongueFrontness !== targetPosition.tongueFrontness) {
        if (actual.tongueFrontness === '前' && targetPosition.tongueFrontness === '后') {
            suggestions.push('需要将舌头后移，靠近软腭');
        } else if (actual.tongueFrontness === '后' && targetPosition.tongueFrontness === '前') {
            suggestions.push('需要将舌头前移，靠近硬腭');
        }
    }

    // 比较唇形
    if (actual.lipRounding !== targetPosition.lipRounding) {
        if (actual.lipRounding === '圆唇' && targetPosition.lipRounding === '不圆唇') {
            suggestions.push('需要放松嘴唇，不要过度圆唇');
        } else if (actual.lipRounding === '不圆唇' && targetPosition.lipRounding === '圆唇') {
            suggestions.push('需要稍微圆唇，让嘴唇更圆润');
        }
    }

    return {
        f1Difference: 0, // 这里可以计算实际的频率差异
        f2Difference: 0,
        suggestions
    };
}
