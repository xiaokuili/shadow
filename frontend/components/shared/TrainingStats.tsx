import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StatItem {
    label: string;
    value: string | number;
    color?: 'blue' | 'green' | 'orange' | 'red';
}

interface TrainingStatsProps {
    title: string;
    stats: StatItem[];
    additionalInfo?: React.ReactNode;
}

export default function TrainingStats({ title, stats, additionalInfo }: TrainingStatsProps) {
    const getColorClass = (color?: string) => {
        switch (color) {
            case 'blue': return 'text-blue-600';
            case 'green': return 'text-green-600';
            case 'orange': return 'text-orange-600';
            case 'red': return 'text-red-600';
            default: return 'text-gray-600';
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {stats.map((stat, index) => (
                    <div key={index} className="text-center">
                        <div className={`text-2xl font-bold ${getColorClass(stat.color)}`}>
                            {stat.value}
                        </div>
                        <div className="text-sm text-gray-500">{stat.label}</div>
                    </div>
                ))}

                {additionalInfo && (
                    <div className="pt-4 border-t">
                        {additionalInfo}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
