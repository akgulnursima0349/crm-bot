"use client"

import { useState, useEffect } from "react"
import { useTools } from "@/lib/tool-context"
import { meetingsApi } from "@/lib/api"
import { getSocket } from "@/lib/socket"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Play, Square, Video, Bot, CheckCircle2, PictureInPicture2 } from "lucide-react"

interface MeetingStartProps {
    showPipButton?: boolean
    onOpenPiP?: () => void
    isPipOpen?: boolean
    canOpenPiP?: boolean
}

export function MeetingStart({ showPipButton, onOpenPiP, isPipOpen, canOpenPiP }: MeetingStartProps) {
    const { meetingStatus, setMeetingStatus, currentMeetingId, setCurrentMeetingId, setActiveTab } = useTools()
    const [url, setUrl] = useState("")
    const [liveChunks, setLiveChunks] = useState<{ speaker: string; content: string; timestamp: string }[]>([])
    const [error, setError] = useState("")
    const [stopping, setStopping] = useState(false)

    // Restore URL from active meeting on mount
    useEffect(() => {
        if (currentMeetingId && meetingStatus !== "idle") {
            meetingsApi.getStatus(currentMeetingId)
                .then(res => {
                    if (res.data?.meetUrl) {
                        setUrl(res.data.meetUrl)
                    }
                })
                .catch(() => { })
        }
    }, [currentMeetingId, meetingStatus])

    useEffect(() => {
        const socket = getSocket()

        socket.on("meeting-status", (data: { meetingId: string; status: string }) => {
            console.log("[Socket] Meeting status update:", data)
            if (data.status === "active") {
                setMeetingStatus("active")
                setStopping(false)
            } else if (data.status === "connecting") {
                setMeetingStatus("connecting")
            } else if (data.status === "ended" || data.status === "failed") {
                setMeetingStatus("idle")
                setCurrentMeetingId(null)
                setStopping(false)
            }
        })

        socket.on("transcript-update", (data: { meetingId: string; chunks: any[] }) => {
            setLiveChunks(data.chunks)
        })

        return () => {
            socket.off("meeting-status")
            socket.off("transcript-update")
        }
    }, [setMeetingStatus, setCurrentMeetingId])

    const handleStart = async () => {
        if (!url) return
        setError("")
        setMeetingStatus("connecting")

        // Open PiP immediately on user click (before async call, so user gesture is still valid)
        if (canOpenPiP && onOpenPiP) {
            onOpenPiP()
        }

        try {
            console.log("[API] Starting meeting...")
            const res = await meetingsApi.start(url)
            console.log("[API] Meeting start response:", res.data)
            setCurrentMeetingId(res.data.id)
            // Status transitions are handled by WebSocket events (connecting → active)
        } catch (err: any) {
            console.error("[API] Meeting start error:", err)
            setError(err.response?.data?.message || "Toplantı başlatılamadı")
            setMeetingStatus("idle")
        }
    }

    const handleStop = async () => {
        if (!currentMeetingId) {
            setMeetingStatus("idle")
            setUrl("")
            return
        }
        setStopping(true)
        setError("")
        try {
            await meetingsApi.stop(currentMeetingId)
            // Wait briefly for backend to process, then reset
            setMeetingStatus("idle")
            setCurrentMeetingId(null)
            setUrl("")
            setLiveChunks([])
            // Switch to transcripts view to see the result
            setActiveTab("transcripts")
        } catch (err: any) {
            setError(err.response?.data?.message || "Toplantı durdurulamadı")
        } finally {
            setStopping(false)
        }
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-up">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Manuel Toplantı</h1>
                    <p className="text-muted-foreground">Toplantı URL'sini girerek botu anında davet edin.</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-2xl shadow-sm border border-border/50">
                    <div className={`w-2 h-2 rounded-full ${meetingStatus === "active" ? "bg-green-500 animate-pulse" : meetingStatus === "connecting" ? "bg-yellow-500 animate-pulse" : "bg-gray-300"}`} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                        {meetingStatus === "active" ? "Canlı" : meetingStatus === "connecting" ? "Bağlanıyor" : "Beklemede"}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <Card className="md:col-span-2 border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden self-start">
                    <CardHeader className="bg-foreground text-background">
                        <CardTitle className="text-white">Bot Kontrol Paneli</CardTitle>
                        <CardDescription className="text-white/60">Google Meet URL'sini yapıştırın ve botu gönderin.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8 space-y-6">
                        <div className="space-y-4">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Toplantı Linki</label>
                            <div className="flex gap-4">
                                <Input placeholder="meet.google.com/xxx-xxxx-xxx" value={url} onChange={(e) => setUrl(e.target.value)} disabled={meetingStatus !== "idle"} className="h-14 rounded-2xl bg-white border-border/50 focus:ring-2 focus:ring-foreground transition-all" />
                                {meetingStatus === "idle" ? (
                                    <Button onClick={handleStart} disabled={!url} className="h-14 px-8 rounded-2xl bg-foreground text-background hover:bg-foreground/90 font-bold gap-2 shadow-xl">
                                        Botu Gönder <Play className="w-4 h-4" />
                                    </Button>
                                ) : (
                                    <Button variant="destructive" onClick={handleStop} disabled={stopping} className="h-14 px-8 rounded-2xl font-bold gap-2 shadow-xl">
                                        {stopping ? "Durduruluyor..." : "Durdur"} <Square className="w-4 h-4" />
                                    </Button>
                                )}
                            </div>
                            {error && <p className="text-sm text-red-500">{error}</p>}
                        </div>

                        {meetingStatus !== "idle" && (
                            <div className="p-6 bg-secondary/50 rounded-2xl border border-border/50 space-y-4 animate-fade-in">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-foreground text-background flex items-center justify-center"><Video className="w-5 h-5" /></div>
                                        <div>
                                            <p className="text-sm font-bold">Ashera Bot</p>
                                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{meetingStatus === "active" ? "Toplantıya Katıldı" : "Bağlantı Kuruluyor..."}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /><span className="text-[10px] font-bold uppercase">Ses Yakalanıyor</span></div>
                                </div>
                                {meetingStatus === "active" && (
                                    <div className="space-y-3 pt-4 border-t border-border/50">
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Canlı Transkript</p>
                                        <div className="space-y-2">
                                            {liveChunks.length > 0 ? liveChunks.map((chunk, idx) => (
                                                <p key={idx} className="text-xs italic"><span className="font-bold not-italic">{chunk.speaker}:</span> "{chunk.content}"</p>
                                            )) : (
                                                <p className="text-xs italic opacity-50">"Konuşmalar dinleniyor..."</p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden self-start">
                    <CardHeader><CardTitle className="flex items-center gap-2"><Bot className="w-5 h-5" /> Bot Durumu</CardTitle></CardHeader>
                    <CardContent>
                        {meetingStatus === "idle" ? (
                            <div className="flex flex-col items-center justify-center py-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4"><Bot className="w-8 h-8 text-muted-foreground opacity-20" /></div>
                                <p className="text-sm font-medium text-muted-foreground">Bot şu an uykuda</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="flex items-center gap-4">
                                    <div className={`w-3 h-3 rounded-full ${meetingStatus === "connecting" ? "bg-yellow-500 animate-pulse" : "bg-green-500"}`} />
                                    <div>
                                        <p className="text-sm font-bold">{meetingStatus === "connecting" ? "Toplantıya Katılıyor..." : "Toplantıya Katıldı"}</p>
                                        <p className="text-xs text-muted-foreground truncate max-w-[150px]">{url}</p>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-xl"><span className="text-xs font-medium">Transkripsiyon</span><CheckCircle2 className={`w-4 h-4 ${meetingStatus === "active" ? "text-green-500" : "text-muted-foreground"}`} /></div>
                                    <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-xl"><span className="text-xs font-medium">Ses yakalama</span><CheckCircle2 className={`w-4 h-4 ${meetingStatus === "active" ? "text-green-500" : "text-muted-foreground"}`} /></div>
                                </div>
                                {meetingStatus === "connecting" && (
                                    <div className="p-4 bg-yellow-50 border border-yellow-100 rounded-2xl"><p className="text-xs text-yellow-700 font-medium leading-relaxed">Bot toplantıya katılıyor, lütfen bekleyin...</p></div>
                                )}
                                {meetingStatus === "active" && (
                                    <div className="p-4 bg-green-50 border border-green-100 rounded-2xl"><p className="text-xs text-green-700 font-medium leading-relaxed">Bot toplantıya katıldı ve dinliyor.</p></div>
                                )}
                                {showPipButton && (
                                    <Button
                                        onClick={onOpenPiP}
                                        className="w-full h-12 rounded-2xl bg-foreground text-background hover:bg-foreground/90 font-bold gap-2 shadow-xl animate-fade-up"
                                    >
                                        <PictureInPicture2 className="w-4 h-4" />
                                        Live Brief'i Köşeye Sabitle
                                    </Button>
                                )}
                                {isPipOpen && (
                                    <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-center gap-3">
                                        <PictureInPicture2 className="w-4 h-4 text-blue-600" />
                                        <p className="text-xs text-blue-700 font-medium">Live Brief mini pencerede aktif</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
