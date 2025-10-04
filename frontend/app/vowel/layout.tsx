import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface TrainingLayoutProps {
    children: React.ReactNode;
}

export default function TrainingLayout({ children }: TrainingLayoutProps) {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* 训练模块头部 */}
            <div className="bg-white border-b">
                <div className="max-w-7xl mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">元音发音训练</h1>
                            <p className="text-gray-600 mt-1">通过科学方法提升英语发音准确性</p>
                        </div>

                        {/* 训练进度概览 */}
                        <div className="flex items-center space-x-6">
                            <div className="text-center">
                                <div className="text-sm text-gray-500">今日训练</div>
                                <div className="text-lg font-semibold">15 分钟</div>
                            </div>
                            <div className="text-center">
                                <div className="text-sm text-gray-500">连续天数</div>
                                <div className="text-lg font-semibold">7 天</div>
                            </div>
                            <div className="text-center">
                                <div className="text-sm text-gray-500">总体进度</div>
                                <div className="text-lg font-semibold">68%</div>
                            </div>
                        </div>
                    </div>

                    {/* 训练模式导航 */}
                    <div className="flex space-x-1 mt-6">
                        <Badge variant="default" className="px-4 py-2">
                            single
                        </Badge>
                        <Badge variant="outline" className="px-4 py-2">
                            sequence
                        </Badge>
                        <Badge variant="outline" className="px-4 py-2">
                        context
                        </Badge>
                    </div>
                </div>
            </div>

            {/* 主要内容区域 */}
            <div className="max-w-7xl mx-auto px-4 py-8">
                {children}
            </div>
        </div>
    );
}
