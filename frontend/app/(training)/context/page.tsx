import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export default function ApplicationTrainingPage() {
    // 模拟数据
    const wordPairs = [
        {
            id: 'sheep-ship',
            word1: 'sheep',
            word2: 'ship',
            vowel1: '/iː/',
            vowel2: '/ɪ/',
            difficulty: 'easy',
            mastery: 88,
            status: 'completed'
        },
        {
            id: 'beat-bit',
            word1: 'beat',
            word2: 'bit',
            vowel1: '/iː/',
            vowel2: '/ɪ/',
            difficulty: 'easy',
            mastery: 75,
            status: 'in-progress'
        },
        {
            id: 'pool-pull',
            word1: 'pool',
            word2: 'pull',
            vowel1: '/uː/',
            vowel2: '/ʊ/',
            difficulty: 'medium',
            mastery: 45,
            status: 'in-progress'
        },
        {
            id: 'bat-bet',
            word1: 'bat',
            word2: 'bet',
            vowel1: '/æ/',
            vowel2: '/e/',
            difficulty: 'medium',
            mastery: 0,
            status: 'not-started'
        },
    ];

    const sentences = [
        {
            id: 'sheep-sentence',
            text: 'The sheep is sleeping in the field.',
            targetVowel: '/iː/',
            difficulty: 'easy',
            mastery: 80,
            status: 'in-progress'
        },
        {
            id: 'ship-sentence',
            text: 'The ship is sailing on the sea.',
            targetVowel: '/ɪ/',
            difficulty: 'easy',
            mastery: 0,
            status: 'not-started'
        },
    ];

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case 'easy': return 'bg-green-100 text-green-800';
            case 'medium': return 'bg-yellow-100 text-yellow-800';
            case 'hard': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800';
            case 'in-progress': return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="space-y-6">
            {/* 页面标题和预计时间 */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-semibold text-gray-900">应用训练</h2>
                    <p className="text-gray-600">实际语境中的发音训练</p>
                </div>
                <div className="text-right">
                    <div className="text-sm text-gray-500">预计学习时间</div>
                    <div className="text-lg font-semibold text-blue-600">15 分钟</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 单词对比训练 */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>单词对比</span>
                            <Badge variant="outline">4 组</Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {wordPairs.map((pair) => (
                                <div
                                    key={pair.id}
                                    className="p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center space-x-2">
                                            <span className="font-medium">{pair.word1}</span>
                                            <span className="text-gray-400">vs</span>
                                            <span className="font-medium">{pair.word2}</span>
                                        </div>

                                        <div className="flex items-center space-x-2">
                                            <Badge className={getDifficultyColor(pair.difficulty)}>
                                                {pair.difficulty === 'easy' ? '简单' : '中等'}
                                            </Badge>
                                            <Badge className={getStatusColor(pair.status)}>
                                                {pair.status === 'completed' ? '已完成' :
                                                    pair.status === 'in-progress' ? '进行中' : '未开始'}
                                            </Badge>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-gray-600">
                                            {pair.vowel1} vs {pair.vowel2}
                                        </div>

                                        <div className="flex items-center space-x-3">
                                            <div className="w-20">
                                                <div className="flex justify-between text-xs text-gray-500 mb-1">
                                                    <span>准确度</span>
                                                    <span>{pair.mastery}%</span>
                                                </div>
                                                <Progress value={pair.mastery} className="h-1.5" />
                                            </div>

                                            <Button size="sm" variant="outline">
                                                练习
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* 句子训练 */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>句子训练</span>
                            <Badge variant="outline">2 句</Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {sentences.map((sentence) => (
                                <div
                                    key={sentence.id}
                                    className="p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <div className="mb-2">
                                        <p className="text-sm font-medium mb-1">"{sentence.text}"</p>
                                        <div className="text-xs text-gray-500">
                                            目标元音: <span className="font-mono">{sentence.targetVowel}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                            <Badge className={getDifficultyColor(sentence.difficulty)}>
                                                简单
                                            </Badge>
                                            <Badge className={getStatusColor(sentence.status)}>
                                                {sentence.status === 'in-progress' ? '进行中' : '未开始'}
                                            </Badge>
                                        </div>

                                        <div className="flex items-center space-x-3">
                                            <div className="w-20">
                                                <div className="flex justify-between text-xs text-gray-500 mb-1">
                                                    <span>准确度</span>
                                                    <span>{sentence.mastery}%</span>
                                                </div>
                                                <Progress value={sentence.mastery} className="h-1.5" />
                                            </div>

                                            <Button size="sm" variant="outline">
                                                练习
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* 训练统计 */}
                <Card>
                    <CardHeader>
                        <CardTitle>应用统计</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-blue-600">1/6</div>
                            <div className="text-sm text-gray-500">已完成项目</div>
                        </div>

                        <div className="text-center">
                            <div className="text-2xl font-bold text-green-600">76.5%</div>
                            <div className="text-sm text-gray-500">平均准确度</div>
                        </div>

                        <div className="text-center">
                            <div className="text-2xl font-bold text-orange-600">12</div>
                            <div className="text-sm text-gray-500">训练次数</div>
                        </div>

                        <div className="pt-4 border-t">
                            <div className="text-sm font-medium mb-2">语境适应</div>
                            <div className="space-y-1">
                                <div className="text-sm text-gray-600">• 单词对比: 良好</div>
                                <div className="text-sm text-gray-600">• 句子应用: 需加强</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
