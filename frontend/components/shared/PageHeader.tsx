interface PageHeaderProps {
    title: string;
    description: string;
    estimatedTime: number;
    timeUnit?: '分钟' | '小时';
}

export default function PageHeader({
    title,
    description,
    estimatedTime,
    timeUnit = '分钟'
}: PageHeaderProps) {
    return (
        <div className="flex items-center justify-between">
            <div>
                <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
                <p className="text-gray-600">{description}</p>
            </div>
            <div className="text-right">
                <div className="text-sm text-gray-500">预计学习时间</div>
                <div className="text-lg font-semibold text-blue-600">
                    {estimatedTime} {timeUnit}
                </div>
            </div>
        </div>
    );
}
