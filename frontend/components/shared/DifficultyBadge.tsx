import { Badge } from "@/components/ui/badge";

interface DifficultyBadgeProps {
    difficulty: 'easy' | 'medium' | 'hard';
    size?: 'sm' | 'md';
}

export default function DifficultyBadge({ difficulty, size = 'md' }: DifficultyBadgeProps) {
    const getDifficultyConfig = (difficulty: string) => {
        switch (difficulty) {
            case 'easy':
                return {
                    label: '简单',
                    className: 'bg-green-100 text-green-800'
                };
            case 'medium':
                return {
                    label: '中等',
                    className: 'bg-yellow-100 text-yellow-800'
                };
            case 'hard':
                return {
                    label: '困难',
                    className: 'bg-red-100 text-red-800'
                };
            default:
                return {
                    label: '未知',
                    className: 'bg-gray-100 text-gray-800'
                };
        }
    };

    const config = getDifficultyConfig(difficulty);
    const sizeClass = size === 'sm' ? 'text-xs px-2 py-1' : 'text-sm px-3 py-1';

    return (
        <Badge className={`${config.className} ${sizeClass}`}>
            {config.label}
        </Badge>
    );
}
