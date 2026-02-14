"use client"

import { useState, useEffect } from "react"
import { getSocket } from "@/lib/socket"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Sparkles, AlertCircle, TrendingUp, HelpCircle, Lightbulb, Eye, X, Target, MessageCircle, Zap } from "lucide-react"

interface BriefItem {
    type: "risk" | "opportunity" | "tip" | "question" | "insight"
    title?: string
    message: string
    severity?: string
    keyMoment?: string
    suggestedAction?: string
    speakerInsight?: string
}

const typeConfig = {
    risk: { icon: AlertCircle, color: "text-red-600 bg-red-50 border-red-100", label: "Risk" },
    opportunity: { icon: TrendingUp, color: "text-green-600 bg-green-50 border-green-100", label: "Fırsat" },
    tip: { icon: Lightbulb, color: "text-blue-600 bg-blue-50 border-blue-100", label: "Öneri" },
    question: { icon: HelpCircle, color: "text-purple-600 bg-purple-50 border-purple-200", label: "Soru" },
    insight: { icon: Eye, color: "text-amber-600 bg-amber-50 border-amber-100", label: "Gözlem" },
}

interface LiveBriefProps {
    onClose?: () => void
    pipMode?: boolean
    inline?: boolean
}

export function LiveBrief({ onClose, pipMode = false, inline = false }: LiveBriefProps) {
    const [briefs, setBriefs] = useState<BriefItem[]>([])
    const [sentiment, setSentiment] = useState(70)
    const [meetingScore, setMeetingScore] = useState(0)
    const [expandedIdx, setExpandedIdx] = useState<number | null>(null)

    useEffect(() => {
        const socket = getSocket()

        socket.on("live-brief", (data: any) => {
            if (data.message) {
                setBriefs(prev => {
                    const newItem: BriefItem = {
                        type: (data.type as BriefItem["type"]) || "tip",
                        title: data.title,
                        message: data.message,
                        severity: data.severity,
                        keyMoment: data.keyMoment,
                        suggestedAction: data.suggestedAction,
                        speakerInsight: data.speakerInsight,
                    }
                    return [newItem, ...prev].slice(0, 8)
                })
            }
            if (data.sentiment !== undefined) {
                setSentiment(data.sentiment)
            }
            if (data.meetingScore !== undefined) {
                setMeetingScore(data.meetingScore)
            }
        })

        return () => {
            socket.off("live-brief")
        }
    }, [])

    const displayBriefs = briefs.length > 0 ? briefs : [
        { type: "insight" as const, title: "Analiz Başlıyor", message: "Toplantı analiz ediliyor... Detaylı öneriler birazdan gelecek." }
    ]

    const scoreColor = meetingScore >= 70 ? "text-green-600" : meetingScore >= 40 ? "text-yellow-600" : "text-red-600"
    const scoreBarColor = meetingScore >= 70 ? "bg-green-500" : meetingScore >= 40 ? "bg-yellow-500" : "bg-red-500"

    return (
        <Card className={
            pipMode
                ? "w-full h-full border-none bg-white rounded-none overflow-hidden flex flex-col"
                : inline
                    ? "w-full border-none shadow-none bg-transparent rounded-none overflow-hidden"
                    : "w-80 border-none shadow-2xl bg-white/90 backdrop-blur-2xl rounded-3xl overflow-hidden animate-slide-in-right fixed right-6 bottom-6 z-50"
        }>
            <CardHeader className="p-4 border-b border-border/50 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <CardTitle className="text-sm font-bold uppercase tracking-widest">Live Brief</CardTitle>
                </div>
                <div className="flex items-center gap-3">
                    {meetingScore > 0 && (
                        <div className="flex items-center gap-1.5">
                            <Target className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className={`text-xs font-black ${scoreColor}`}>{meetingScore}</span>
                        </div>
                    )}
                    {onClose && (
                        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </CardHeader>
            <CardContent className={`p-4 space-y-3 overflow-y-auto custom-scrollbar ${pipMode ? "flex-1" : "max-h-[500px]"}`}>
                {/* Score Bars */}
                {(meetingScore > 0 || briefs.length > 0) && (
                    <div className="space-y-2 pb-3 border-b border-border/30">
                        <div className="flex items-center justify-between">
                            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Toplantı Skoru</span>
                            <span className={`text-[10px] font-black ${scoreColor}`}>{meetingScore}/100</span>
                        </div>
                        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-700 ${scoreBarColor}`}
                                style={{ width: `${meetingScore}%` }}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Duygu Durumu</span>
                            <span className="text-[10px] font-black">
                                %{sentiment} {sentiment >= 60 ? "Pozitif" : sentiment >= 40 ? "Nötr" : "Negatif"}
                            </span>
                        </div>
                        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ${sentiment >= 60 ? "bg-green-500" : sentiment >= 40 ? "bg-yellow-500" : "bg-red-500"}`}
                                style={{ width: `${sentiment}%` }}
                            />
                        </div>
                    </div>
                )}

                {/* Brief Cards */}
                {displayBriefs.map((item, idx) => {
                    const config = typeConfig[item.type] || typeConfig.tip
                    const Icon = config.icon
                    const isExpanded = expandedIdx === idx
                    const hasDetails = item.keyMoment || item.suggestedAction || item.speakerInsight

                    return (
                        <div
                            key={idx}
                            className={`p-3 rounded-2xl border ${config.color} animate-fade-up ${hasDetails ? "cursor-pointer" : ""}`}
                            style={{ animationDelay: `${idx * 0.08}s` }}
                            onClick={() => hasDetails && setExpandedIdx(isExpanded ? null : idx)}
                        >
                            <div className="flex items-start gap-2.5">
                                <Icon className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-[9px] font-bold uppercase tracking-wider opacity-70">
                                            {config.label} {item.severity ? `• ${item.severity}` : ""}
                                        </p>
                                        {hasDetails && (
                                            <span className="text-[8px] opacity-50">{isExpanded ? "▲" : "▼"}</span>
                                        )}
                                    </div>
                                    {item.title && (
                                        <p className="text-xs font-black mt-0.5">{item.title}</p>
                                    )}
                                    <p className="text-[11px] font-medium leading-relaxed mt-1">{item.message}</p>

                                    {/* Expanded Details */}
                                    {isExpanded && (
                                        <div className="mt-2.5 pt-2.5 border-t border-current/10 space-y-2">
                                            {item.keyMoment && (
                                                <div className="flex items-start gap-1.5">
                                                    <Zap className="w-3 h-3 flex-shrink-0 mt-0.5 opacity-70" />
                                                    <div>
                                                        <p className="text-[8px] font-bold uppercase tracking-wider opacity-60">Kritik An</p>
                                                        <p className="text-[10px] font-medium leading-relaxed">{item.keyMoment}</p>
                                                    </div>
                                                </div>
                                            )}
                                            {item.suggestedAction && (
                                                <div className="flex items-start gap-1.5">
                                                    <Target className="w-3 h-3 flex-shrink-0 mt-0.5 opacity-70" />
                                                    <div>
                                                        <p className="text-[8px] font-bold uppercase tracking-wider opacity-60">Önerilen Aksiyon</p>
                                                        <p className="text-[10px] font-medium leading-relaxed">{item.suggestedAction}</p>
                                                    </div>
                                                </div>
                                            )}
                                            {item.speakerInsight && (
                                                <div className="flex items-start gap-1.5">
                                                    <MessageCircle className="w-3 h-3 flex-shrink-0 mt-0.5 opacity-70" />
                                                    <div>
                                                        <p className="text-[8px] font-bold uppercase tracking-wider opacity-60">Konuşmacı</p>
                                                        <p className="text-[10px] font-medium leading-relaxed">{item.speakerInsight}</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </CardContent>
        </Card>
    )
}
