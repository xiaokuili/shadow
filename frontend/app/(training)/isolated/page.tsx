import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export default function IsolatedTrainingPage() {
    // 模拟数据
    const vowels = [
        { symbol: '/iː/', name: '前高不圆唇', mastery: 85, status: 'completed' },
        { symbol: '/ɪ/', name: '前高不圆唇', mastery: 72, status: 'in-progress' },
        { symbol: '/e/', name: '前中不圆唇', mastery: 45, status: 'in-progress' },
        { symbol: '/æ/', name: '前低不圆唇', mastery: 0, status: 'not-started' },
        { symbol: '/ɑː/', name: '后低不圆唇', mastery: 0, status: 'not-started' },
        { symbol: '/ɔː/', name: '后中圆唇', mastery: 0, status: 'not-started' },
        { symbol: '/ʊ/', name: '后高圆唇', mastery: 0, status: 'not-started' },
        { symbol: '/uː/', name: '后高圆唇', mastery: 0, status: 'not-started' },
    ];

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
                    <h2 className="text-xl font-semibold text-gray-900">独立训练</h2>
                    <p className="text-gray-600">单个元音精准发音训练</p>
                </div>
                <div className="text-right">
                    <div className="text-sm text-gray-500">预计学习时间</div>
                    <div className="text-lg font-semibold text-blue-600">10 分钟</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 元音列表 */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>元音列表</span>
                            <Badge variant="outline">8 个元音</Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {vowels.map((vowel) => (
                                <div
                                    key={vowel.symbol}
                                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center space-x-4">
                                        <div className="text-2xl font-mono">{vowel.symbol}</div>
                                        <div>
                                            <div className="font-medium">{vowel.name}</div>
                                            <div className="text-sm text-gray-500">元音</div>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-4">
                                        <div className="w-24">
                                            <div className="flex justify-between text-xs text-gray-500 mb-1">
                                                <span>掌握度</span>
                                                <span>{vowel.mastery}%</span>
                                            </div>
                                            <Progress value={vowel.mastery} className="h-2" />
                                        </div>

                                        <Badge className={getStatusColor(vowel.status)}>
                                            {vowel.status === 'completed' ? '已完成' :
                                                vowel.status === 'in-progress' ? '进行中' : '未开始'}
                                        </Badge>

                                        <Button
                                            size="sm"
                                            variant={vowel.status === 'not-started' ? 'outline' : 'default'}
                                        >
                                            {vowel.status === 'not-started' ? '开始' : '继续'}
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* 训练统计 */}
                <Card>
                    <CardHeader>
                        <CardTitle>训练统计</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-blue-600">2/8</div>
                            <div className="text-sm text-gray-500">已完成元音</div>
                        </div>

                        <div className="text-center">
                            <div className="text-2xl font-bold text-green-600">78.5%</div>
                            <div className="text-sm text-gray-500">平均准确度</div>
                        </div>

                        <div className="text-center">
                            <div className="text-2xl font-bold text-orange-600">15</div>
                            <div className="text-sm text-gray-500">训练次数</div>
                        </div>

                        <div className="pt-4 border-t">
                            <div className="text-sm font-medium mb-2">薄弱环节</div>
                            <div className="space-y-1">
                                <div className="text-sm text-gray-600">• 前中元音 /e/</div>
                                <div className="text-sm text-gray-600">• 舌位控制</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
