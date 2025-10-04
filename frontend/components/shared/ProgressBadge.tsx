import { Badge } from "@/components/ui/badge";

interface ProgressBadgeProps {
    status: 'completed' | 'in-progress' | 'not-started';
    size?: 'sm' | 'md';
}

export default function ProgressBadge({ status, size = 'md' }: ProgressBadgeProps) {
    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'completed':
                return {
                    label: '已完成',
                    className: 'bg-green-100 text-green-800'
                };
            case 'in-progress':
                return {
                    label: '进行中',
                    className: 'bg-blue-100 text-blue-800'
                };
            default:
                return {
                    label: '未开始',
                    className: 'bg-gray-100 text-gray-800'
                };
        }
    };

    const config = getStatusConfig(status);
    const sizeClass = size === 'sm' ? 'text-xs px-2 py-1' : 'text-sm px-3 py-1';

    return (
        <Badge className={`${config.className} ${sizeClass}`}>
            {config.label}
        </Badge>
    );
}
