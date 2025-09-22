import React, { useEffect, useMemo, useRef, useState } from 'react'

interface Cue {
    id: string
    index: number
    startMs: number
    endMs: number
    text: string
}

interface ShadowProps {
    selectedSourceId: string | null
}

function parseTimeToMs(time: string): number {
    // 00:00:12,345 -> ms
    const m = time.match(/(\d{2}):(\d{2}):(\d{2}),(\d{3})/)
    if (!m) return 0
    const [, hh, mm, ss, ms] = m
    return (
        parseInt(hh, 10) * 3600000 +
        parseInt(mm, 10) * 60000 +
        parseInt(ss, 10) * 1000 +
        parseInt(ms, 10)
    )
}

function parseSrt(srt: string): Cue[] {
    const blocks = srt.replace(/\r/g, '').split(/\n\n+/)
    const cues: Cue[] = []
    for (const block of blocks) {
        const lines = block.split('\n').filter(Boolean)
        if (lines.length < 2) continue
        const maybeIndex = parseInt(lines[0], 10)
        const timeLine = lines.length > 2 ? lines[1] : lines[0]
        const textLines = lines.length > 2 ? lines.slice(2) : lines.slice(1)
        const tm = timeLine.match(/(\d{2}:\d{2}:\d{2},\d{3})\s+-->\s+(\d{2}:\d{2}:\d{2},\d{3})/)
        if (!tm) continue
        const startMs = parseTimeToMs(tm[1])
        const endMs = parseTimeToMs(tm[2])
        const text = textLines.join('\n')
        const index = Number.isNaN(maybeIndex) ? cues.length + 1 : maybeIndex
        cues.push({ id: `${index}-${startMs}`, index, startMs, endMs, text })
    }
    return cues.sort((a, b) => a.startMs - b.startMs).map((c, i) => ({ ...c, index: i }))
}

function parseVtt(vtt: string): Cue[] {
    // Basic WEBVTT parser: supports timestamps like 00:00:12.345 --> 00:00:15.000
    const content = vtt.replace(/\r/g, '').replace(/^WEBVTT.*\n+/, '')
    const blocks = content.split(/\n\n+/)
    const cues: Cue[] = []
    let ordinal = 0
    for (const block of blocks) {
        const lines = block.split('\n').filter(Boolean)
        if (lines.length === 0) continue
        let i = 0
        // optional numeric index line
        if (/^\d+$/.test(lines[0])) {
            i = 1
        }
        if (i >= lines.length) continue
        const timeLine = lines[i]
        const tm = timeLine.match(/(\d{2}:\d{2}:\d{2}\.\d{3})\s+-->\s+(\d{2}:\d{2}:\d{2}\.\d{3})/)
        if (!tm) continue
        const parseVttTime = (t: string) => {
            const m = t.match(/(\d{2}):(\d{2}):(\d{2})\.(\d{3})/)
            if (!m) return 0
            const [, hh, mm, ss, ms] = m
            return (
                parseInt(hh, 10) * 3600000 +
                parseInt(mm, 10) * 60000 +
                parseInt(ss, 10) * 1000 +
                parseInt(ms, 10)
            )
        }
        const startMs = parseVttTime(tm[1])
        const endMs = parseVttTime(tm[2])
        const text = lines.slice(i + 1).join('\n')
        cues.push({ id: `${++ordinal}-${startMs}`, index: ordinal, startMs, endMs, text })
    }
    return cues.sort((a, b) => a.startMs - b.startMs).map((c, i) => ({ ...c, index: i }))
}

interface ShadowItem { cueIndex: number; attempts: { id: string; createdAt: number; audioPath?: string; notes?: string }[] }

export default function Shadow({ selectedSourceId }: ShadowProps) {
    const videoRef = useRef<HTMLVideoElement | null>(null)
    const listRef = useRef<HTMLDivElement | null>(null)

    const [videoUrl, setVideoUrl] = useState<string | null>(null)
    const [cues, setCues] = useState<Cue[]>([])
    const [activeIndex, setActiveIndex] = useState<number>(-1)
    const [loading, setLoading] = useState<boolean>(false)
    const [error, setError] = useState<string | null>(null)

    const [items, setItems] = useState<ShadowItem[]>([])

    // Recording state
    const mediaStreamRef = useRef<MediaStream | null>(null)
    const mediaRecorderRef = useRef<MediaRecorder | null>(null)
    const chunksRef = useRef<BlobPart[]>([])
    const [recordingIndex, setRecordingIndex] = useState<number | null>(null)

    useEffect(() => {
        let aborted = false
        const load = async () => {
            if (!selectedSourceId) {
                setVideoUrl(null)
                setCues([])
                setActiveIndex(-1)
                setItems([])
                return
            }
            setLoading(true)
            setError(null)
            try {
                // details
                const detailRes = await fetch(`/api/sources/${encodeURIComponent(selectedSourceId)}`)
                if (!detailRes.ok) throw new Error('加载素材失败')
                await detailRes.json()

                // video url (stream)
                const vUrl = `/api/sources/${encodeURIComponent(selectedSourceId)}/video`
                // subtitles
                const subRes = await fetch(`/api/sources/${encodeURIComponent(selectedSourceId)}/subtitles`)
                let parsed: Cue[] = []
                if (subRes.ok) {
                    const subData = await subRes.json()
                    const files: Array<{ name: string; content: string }> = subData.files || []
                    // Prefer English, then SRT over VTT
                    const rank = (f: { name: string }) => {
                        const name = f.name.toLowerCase()
                        const enScore = /(^|[.-_])en([.-_]|\.|$)/.test(name) ? 10 : 0
                        const srtScore = name.endsWith('.srt') ? 5 : 0
                        const vttScore = name.endsWith('.vtt') ? 3 : 0
                        return enScore + srtScore + vttScore
                    }
                    files.sort((a, b) => rank(b) - rank(a))
                    const best = files[0]
                    if (best?.content) {
                        if (best.name.toLowerCase().endsWith('.vtt') || /^WEBVTT/m.test(best.content)) {
                            parsed = parseVtt(best.content)
                        } else {
                            parsed = parseSrt(best.content)
                        }
                    }
                }

                // load shadow items
                const itemsRes = await fetch(`/api/shadow/${encodeURIComponent(selectedSourceId)}/items`)
                let loadedItems: ShadowItem[] = []
                if (itemsRes.ok) {
                    const data = await itemsRes.json()
                    loadedItems = Array.isArray(data.items) ? data.items : []
                }

                if (!aborted) {
                    setVideoUrl(vUrl)
                    setCues(parsed)
                    setActiveIndex(parsed.length ? 0 : -1)
                    setItems(loadedItems)
                }
            } catch (e) {
                if (!aborted) setError(e instanceof Error ? e.message : '未知错误')
            } finally {
                if (!aborted) setLoading(false)
            }
        }
        load()
        return () => { aborted = true }
    }, [selectedSourceId])

    // timeupdate -> active cue
    useEffect(() => {
        const el = videoRef.current
        if (!el || cues.length === 0) return
        const onTime = () => {
            const t = Math.floor(el.currentTime * 1000)
            // binary search can be added later; linear is fine for MVP
            let idx = activeIndex
            if (idx < 0 || idx >= cues.length || t < cues[idx].startMs || t >= cues[idx].endMs) {
                idx = cues.findIndex(c => t >= c.startMs && t < c.endMs)
            }
            if (idx !== -1 && idx !== activeIndex) setActiveIndex(idx)
        }
        el.addEventListener('timeupdate', onTime)
        return () => el.removeEventListener('timeupdate', onTime)
    }, [cues, activeIndex])

    useEffect(() => {
        if (activeIndex < 0) return
        const container = listRef.current
        const item = container?.querySelector(`[data-cue="${activeIndex}"]`) as HTMLElement | null
        if (item && container) {
            const cTop = container.scrollTop
            const cBottom = cTop + container.clientHeight
            const iTop = item.offsetTop
            const iBottom = iTop + item.offsetHeight
            if (iTop < cTop || iBottom > cBottom) {
                container.scrollTo({ top: iTop - container.clientHeight / 3, behavior: 'smooth' })
            }
        }
    }, [activeIndex])

    const handleClickCue = (index: number) => {
        const el = videoRef.current
        if (!el || index < 0 || index >= cues.length) return
        el.currentTime = cues[index].startMs / 1000
        el.play().catch(() => { })
        setActiveIndex(index)
    }

    const getAttemptsCount = (index: number) => items.find(i => i.cueIndex === index)?.attempts.length || 0

    const stopRecordingAndUpload = async (index: number) => {
        const mr = mediaRecorderRef.current
        if (!mr) return
        return new Promise<void>((resolve) => {
            mr.onstop = async () => {
                try {
                    const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
                    chunksRef.current = []
                    mediaRecorderRef.current = null
                    // upload
                    if (!selectedSourceId) return resolve()
                    const form = new FormData()
                    form.append('file', blob, 'recording.webm')
                    const upRes = await fetch(`/api/shadow/${encodeURIComponent(selectedSourceId)}/upload`, {
                        method: 'POST',
                        body: form
                    })
                    if (!upRes.ok) throw new Error('上传失败')
                    const upData = await upRes.json()
                    const audioPath: string | undefined = upData.file
                    const itRes = await fetch(`/api/shadow/${encodeURIComponent(selectedSourceId)}/items`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ cueIndex: index, attempt: { audioPath } })
                    })
                    if (!itRes.ok) throw new Error('保存记录失败')
                    const refreshed = await fetch(`/api/shadow/${encodeURIComponent(selectedSourceId)}/items`)
                    const data = await refreshed.json()
                    setItems(Array.isArray(data.items) ? data.items : [])
                } catch (e) {
                    console.error(e)
                    alert(e instanceof Error ? e.message : '录音上传失败')
                } finally {
                    setRecordingIndex(null)
                    if (mediaStreamRef.current) {
                        mediaStreamRef.current.getTracks().forEach(t => t.stop())
                        mediaStreamRef.current = null
                    }
                    resolve()
                }
            }
            mr.stop()
        })
    }

    const handleRecordClick = async (index: number) => {
        try {
            // If recording this index -> stop and upload
            if (recordingIndex === index) {
                await stopRecordingAndUpload(index)
                return
            }
            // If recording another index -> stop that first
            if (recordingIndex !== null) {
                await stopRecordingAndUpload(recordingIndex)
            }
            // Start recording new
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            mediaStreamRef.current = stream
            const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' })
            chunksRef.current = []
            mr.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) chunksRef.current.push(e.data)
            }
            mr.start()
            mediaRecorderRef.current = mr
            setRecordingIndex(index)
        } catch (e) {
            console.error(e)
            alert('无法开始录音，请检查浏览器权限')
        }
    }

    useEffect(() => {
        return () => {
            // Cleanup on unmount
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop()
            }
            if (mediaStreamRef.current) {
                mediaStreamRef.current.getTracks().forEach(t => t.stop())
            }
        }
    }, [])

    return (
        <div className="p-4 border rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-3">Shadow 练习（MVP）</h2>
            {!selectedSourceId && (
                <div className="text-gray-500 text-sm">请选择上方素材开始练习</div>
            )}
            {selectedSourceId && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        {videoUrl ? (
                            <video ref={videoRef} src={videoUrl} controls className="w-full rounded" />
                        ) : (
                            <div className="text-gray-500 text-sm">{loading ? '加载视频中...' : (error || '未找到视频')}</div>
                        )}
                    </div>
                    <div className="border rounded h-80 overflow-auto" ref={listRef}>
                        {cues.length === 0 && (
                            <div className="p-3 text-gray-500 text-sm">{loading ? '加载字幕中...' : '未找到字幕'}</div>
                        )}
                        <div>
                            {cues.map((c, i) => (
                                <div key={c.id} data-cue={i} className={`px-3 py-2 border-b ${i === activeIndex ? 'bg-blue-50' : ''}`}>
                                    <button
                                        onClick={() => handleClickCue(i)}
                                        className="w-full text-left hover:bg-gray-50 rounded"
                                    >
                                        <div className="text-xs text-gray-500">{formatTime(c.startMs)} — {formatTime(c.endMs)}</div>
                                        <div className="whitespace-pre-wrap">{c.text}</div>
                                    </button>
                                    <div className="mt-2 flex items-center gap-2">
                                        <button
                                            onClick={() => handleRecordClick(i)}
                                            className={`px-2 py-1 text-xs rounded ${recordingIndex === i ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'}`}
                                        >
                                            {recordingIndex === i ? '停止并上传' : '开始录音并上传'}
                                        </button>
                                        <span className="ml-auto text-xs text-gray-500">已跟读 {getAttemptsCount(i)} 次</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

function formatTime(ms: number): string {
    const s = Math.floor(ms / 1000)
    const mm = Math.floor(s / 60)
    const ss = s % 60
    const pad = (n: number) => n.toString().padStart(2, '0')
    return `${pad(mm)}:${pad(ss)}`
}
