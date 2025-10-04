import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export default function TransitionTrainingPage() {
    // 模拟数据
    const patterns = [
        {
            id: 'front-high-to-low',
            name: '前元音高低转换',
            sequence: ['/iː/', '/e/', '/æ/'],
            difficulty: 'easy',
            mastery: 90,
            status: 'completed'
        },
        {
            id: 'back-high-to-low',
            name: '后元音高低转换',
            sequence: ['/uː/', '/ɔː/', '/ɑː/'],
            difficulty: 'easy',
            mastery: 75,
            status: 'in-progress'
        },
        {
            id: 'front-to-back',
            name: '前后元音转换',
            sequence: ['/iː/', '/uː/'],
            difficulty: 'medium',
            mastery: 45,
            status: 'in-progress'
        },
        {
            id: 'vowel-triangle',
            name: '元音三角形',
            sequence: ['/iː/', '/ɑː/', '/uː/'],
            difficulty: 'medium',
            mastery: 0,
            status: 'not-started'
        },
        {
            id: 'complex-transition',
            name: '复杂转场',
            sequence: ['/iː/', '/e/', '/æ/', '/ɑː/', '/ɔː/', '/uː/'],
            difficulty: 'hard',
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
                    <h2 className="text-xl font-semibold text-gray-900">转场训练</h2>
                    <p className="text-gray-600">元音间平滑转换训练</p>
                </div>
                <div className="text-right">
                    <div className="text-sm text-gray-500">预计学习时间</div>
                    <div className="text-lg font-semibold text-blue-600">5 分钟</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 转场模式列表 */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>转场模式</span>
                            <Badge variant="outline">5 个模式</Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {patterns.map((pattern) => (
                                <div
                                    key={pattern.id}
                                    className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <div>
                                            <h3 className="font-medium">{pattern.name}</h3>
                                            <div className="flex items-center space-x-2 mt-1">
                                                <Badge className={getDifficultyColor(pattern.difficulty)}>
                                                    {pattern.difficulty === 'easy' ? '简单' :
                                                        pattern.difficulty === 'medium' ? '中等' : '困难'}
                                                </Badge>
                                                <Badge className={getStatusColor(pattern.status)}>
                                                    {pattern.status === 'completed' ? '已完成' :
                                                        pattern.status === 'in-progress' ? '进行中' : '未开始'}
                                                </Badge>
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-4">
                                            <div className="w-24">
                                                <div className="flex justify-between text-xs text-gray-500 mb-1">
                                                    <span>平滑度</span>
                                                    <span>{pattern.mastery}%</span>
                                                </div>
                                                <Progress value={pattern.mastery} className="h-2" />
                                            </div>

                                            <Button
                                                size="sm"
                                                variant={pattern.status === 'not-started' ? 'outline' : 'default'}
                                            >
                                                {pattern.status === 'not-started' ? '开始' : '继续'}
                                            </Button>
                                        </div>
                                    </div>

                                    {/* 转场序列 */}
                                    <div className="flex items-center space-x-2">
                                        <span className="text-sm text-gray-500">转场序列:</span>
                                        <div className="flex items-center space-x-1">
                                            {pattern.sequence.map((vowel, index) => (
                                                <div key={index} className="flex items-center">
                                                    <span className="text-lg font-mono bg-gray-100 px-2 py-1 rounded">
                                                        {vowel}
                                                    </span>
                                                    {index < pattern.sequence.length - 1 && (
                                                        <span className="mx-2 text-gray-400">→</span>
                                                    )}
                                                </div>
                                            ))}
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
                        <CardTitle>转场统计</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-blue-600">1/5</div>
                            <div className="text-sm text-gray-500">已完成模式</div>
                        </div>

                        <div className="text-center">
                            <div className="text-2xl font-bold text-green-600">82.5%</div>
                            <div className="text-sm text-gray-500">平均平滑度</div>
                        </div>

                        <div className="text-center">
                            <div className="text-2xl font-bold text-orange-600">8</div>
                            <div className="text-sm text-gray-500">训练次数</div>
                        </div>

                        <div className="pt-4 border-t">
                            <div className="text-sm font-medium mb-2">改进建议</div>
                            <div className="space-y-1">
                                <div className="text-sm text-gray-600">• 加强前后转换练习</div>
                                <div className="text-sm text-gray-600">• 提高转场速度</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
