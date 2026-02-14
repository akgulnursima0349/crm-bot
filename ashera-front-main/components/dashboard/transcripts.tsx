"use client"

import { useState, useEffect } from "react"
import { transcriptsApi } from "@/lib/api"
import { Transcript } from "@/lib/mock-data"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageSquare, Calendar, Clock, ChevronRight, ArrowLeft, Search, User, Play, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"

export function Transcripts() {
    const [transcripts, setTranscripts] = useState<Transcript[]>([])
    const [selectedTranscript, setSelectedTranscript] = useState<Transcript | null>(null)
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadTranscripts()
    }, [])

    const loadTranscripts = async (query?: string) => {
        try {
            setLoading(true)
            const res = await transcriptsApi.list(query)
            const data = res.data as any[]
            // Map backend data to frontend Transcript interface
            const mapped: Transcript[] = data.map((t: any) => ({
                id: t.id,
                title: t.title || t.meeting?.title || "Toplantı",
                date: t.date || new Date(t.createdAt).toISOString().split("T")[0],
                duration: t.duration || "—",
                company: t.company || t.meeting?.meetUrl || "—",
                speakers: (t.speakers || []).map((s: any) => ({
                    name: s.name || s.speaker || "Konuşmacı",
                    content: s.content || s.text || "",
                    timestamp: s.timestamp || "00:00"
                }))
            }))
            setTranscripts(mapped)
        } catch {
            // Backend not reachable - empty state
            setTranscripts([])
        } finally {
            setLoading(false)
        }
    }

    const handleSearch = (value: string) => {
        setSearch(value)
        // Debounced search
        const timeout = setTimeout(() => {
            loadTranscripts(value || undefined)
        }, 400)
        return () => clearTimeout(timeout)
    }

    const handleSelectTranscript = async (t: Transcript) => {
        try {
            const res = await transcriptsApi.getById(t.id)
            const detail = res.data as any
            setSelectedTranscript({
                id: detail.id,
                title: detail.title || t.title,
                date: detail.date || t.date,
                duration: detail.duration || t.duration,
                company: detail.company || t.company,
                speakers: (detail.speakers || []).map((s: any) => ({
                    name: s.name || s.speaker || "Konuşmacı",
                    content: s.content || s.text || "",
                    timestamp: s.timestamp || "00:00"
                }))
            })
        } catch {
            // Fallback to list data
            setSelectedTranscript(t)
        }
    }

    if (selectedTranscript) {
        return (
            <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
                <Button
                    variant="ghost"
                    onClick={() => setSelectedTranscript(null)}
                    className="hover:bg-transparent -ml-2 text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Transkriptlere Dön
                </Button>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">{selectedTranscript.title}</h1>
                        <div className="flex items-center gap-4 mt-2 text-muted-foreground">
                            <span className="flex items-center gap-1.5 text-sm uppercase tracking-wider font-semibold">
                                <Calendar className="w-4 h-4" /> {selectedTranscript.date}
                            </span>
                            <span className="flex items-center gap-1.5 text-sm uppercase tracking-wider font-semibold">
                                <Clock className="w-4 h-4" /> {selectedTranscript.duration}
                            </span>
                        </div>
                    </div>
                    <Button className="rounded-full bg-foreground text-background gap-2">
                        <Play className="w-4 h-4 fill-current" />
                        Toplantı Kaydını İzle
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    <div className="lg:col-span-3 space-y-6">
                        <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden p-6 md:p-8">
                            <ScrollArea className="h-[600px] pr-4">
                                <div className="space-y-8">
                                    {selectedTranscript.speakers.map((s, idx) => (
                                        <div key={idx} className="group">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${idx % 2 === 0 ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"
                                                        }`}>
                                                        {s.name.split(" ").map(n => n[0]).join("")}
                                                    </div>
                                                    <span className="text-sm font-bold">{s.name}</span>
                                                </div>
                                                <span className="text-[10px] font-bold text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {s.timestamp}
                                                </span>
                                            </div>
                                            <p className="text-sm leading-relaxed text-foreground/80 pl-8">
                                                {s.content}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden">
                            <CardHeader>
                                <CardTitle className="text-sm uppercase tracking-widest font-bold text-muted-foreground">Toplantı Künyesi</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Şirket</p>
                                    <p className="text-sm font-bold">{selectedTranscript.company}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">Katılımcılar</p>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {[...new Set(selectedTranscript.speakers.map(s => s.name))].map((name, i) => (
                                            <span key={i} className="px-2 py-1 bg-secondary rounded-lg text-[10px] font-bold">{name}</span>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-up">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Transkriptler</h1>
                    <p className="text-muted-foreground">Geçmiş toplantılarınızın tüm kayıtları.</p>
                </div>
            </div>

            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                    placeholder="Toplantı veya şirket ara..."
                    className="pl-10 h-12 rounded-2xl border-border bg-white/50 focus-visible:ring-foreground"
                    value={search}
                    onChange={(e) => handleSearch(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground">Transkriptler yükleniyor...</p>
                </div>
            ) : transcripts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                        <MessageSquare className="w-8 h-8 text-muted-foreground opacity-20" />
                    </div>
                    <h3 className="text-lg font-bold mb-2">Henüz transkript yok</h3>
                    <p className="text-sm text-muted-foreground max-w-xs">Bir toplantı başlatın ve bot konuşmaları kaydetsin.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {transcripts.map((t) => (
                        <Card
                            key={t.id}
                            className="border-none shadow-md hover:shadow-xl transition-all duration-300 bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden cursor-pointer group"
                            onClick={() => handleSelectTranscript(t)}
                        >
                            <CardHeader className="pb-4">
                                <div className="flex items-center justify-between mb-3 text-muted-foreground">
                                    <span className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                                        <Calendar className="w-3 h-3" /> {t.date}
                                    </span>
                                    <span className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                                        <Clock className="w-3 h-3" /> {t.duration}
                                    </span>
                                </div>
                                <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors">{t.title}</CardTitle>
                                <CardDescription className="flex items-center gap-1.5 mt-2">
                                    <User className="w-3.5 h-3.5" /> {t.company}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-xs text-muted-foreground line-clamp-2 italic">
                                    {t.speakers[0]?.content ? `"${t.speakers[0].content}"` : "—"}
                                </p>
                                <div className="flex items-center justify-between mt-6">
                                    <div className="flex -space-x-2">
                                        {[...new Set(t.speakers.map(s => s.name))].slice(0, 3).map((name, i) => (
                                            <div key={i} className={`w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold ${i % 2 === 0 ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"}`}>
                                                {name.split(" ").map(n => n[0]).join("")}
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-1 text-[10px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                                        İNCELE <ChevronRight className="w-3 h-3" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
