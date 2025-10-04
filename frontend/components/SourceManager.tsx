import React, { useEffect, useState } from 'react'

interface MaterialItem {
    id: string
    type: 'youtube' | 'bilibili' | 'unknown'
    timestamp: number | null
    directory: string
    videoFile?: string
    transcriptFiles?: string[]
}

interface MaterialManagerProps {
    selectedId?: string | null
    onSelect?: (id: string | null, item?: MaterialItem) => void
}

export default function MaterialManager({ selectedId = null, onSelect }: MaterialManagerProps) {
    const [items, setItems] = useState<MaterialItem[]>([])
    const [loading, setLoading] = useState<boolean>(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false
        const fetchItems = async () => {
            setLoading(true)
            setError(null)
            try {
                const res = await fetch('/api/materials', { cache: 'no-store' })
                if (!res.ok) throw new Error(`加载失败: ${res.status}`)
                const data = await res.json()
                if (!cancelled) setItems(data.items || [])
            } catch (e) {
                if (!cancelled) setError(e instanceof Error ? e.message : '未知错误')
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        fetchItems()
        const timer = setInterval(fetchItems, 5000)
        return () => {
            cancelled = true
            clearInterval(timer)
        }
    }, [])

    const handleSelect = (item: MaterialItem) => {
        if (onSelect) onSelect(item.id === selectedId ? null : item.id, item)
    }

    return (
        <div className="p-4 border rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-3">
                <h2 className="text-xl font-semibold">学习素材</h2>
                <button
                    className="text-sm text-blue-600 hover:underline"
                    onClick={async () => {
                        setLoading(true)
                        try {
                            const res = await fetch('/api/materials', { cache: 'no-store' })
                            const data = await res.json()
                            setItems(data.items || [])
                        } finally {
                            setLoading(false)
                        }
                    }}
                >刷新</button>
            </div>

            {loading && items.length === 0 && (
                <div className="text-gray-500 text-sm">加载中...</div>
            )}
            {error && (
                <div className="text-red-500 text-sm mb-2">{error}</div>
            )}
            {items.length === 0 && !loading && (
                <div className="text-gray-500 text-sm">暂无素材</div>
            )}

            <div className="space-y-2">
                {items.map((item) => (
                    <button
                        key={item.id}
                        className={`w-full text-left p-3 border rounded hover:bg-gray-50 flex items-center justify-between ${selectedId === item.id ? 'ring-2 ring-blue-500' : ''}`}
                        onClick={() => handleSelect(item)}
                    >
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <span className={`text-xs px-2 py-0.5 rounded-full ${item.type === 'youtube' ? 'bg-red-50 text-red-600' : item.type === 'bilibili' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-600'}`}>{item.type}</span>
                                {item.timestamp && (
                                    <span className="text-xs text-gray-500">{new Date(item.timestamp).toLocaleString()}</span>
                                )}
                            </div>
                            <div className="text-sm truncate text-gray-800 mt-1">{item.videoFile || item.id}</div>
                            {item.transcriptFiles && item.transcriptFiles.length > 0 && (
                                <div className="text-xs text-gray-500 truncate">文本: {item.transcriptFiles.join(', ')}</div>
                            )}
                            <div className="text-xs text-gray-400 truncate">目录: {item.directory}</div>
                        </div>
                        {selectedId === item.id && (
                            <span className="text-blue-600 text-sm">已选择</span>
                        )}
                    </button>
                ))}
            </div>
        </div>
    )
}
