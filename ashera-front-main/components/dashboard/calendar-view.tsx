"use client"

import { useState, useEffect } from "react"
import { calendarApi, meetingsApi } from "@/lib/api"
import { CalendarEvent } from "@/lib/mock-data"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Calendar as CalendarIcon, Clock, Users, ChevronRight, Video, ListFilter, Plus, Loader2, Square, FileText } from "lucide-react"

interface MeetingStatus {
    meetingId: string
    meetUrl: string
    status: 'IDLE' | 'CONNECTING' | 'ACTIVE' | 'ENDED' | 'FAILED'
}

interface PreBriefResponse {
    available: boolean
    message?: string
    brief?: {
        attendees: {
            name: string
            email: string
            company?: string
            title?: string
            lastInteraction?: string
        }[]
        pastMeetings: {
            date: string
            summary: string
            sentiment: string
            salesScore: number
        }[]
        keyInsights: string[]
        recommendations: string[]
        generatedAt: string
    }
}

export function CalendarView() {
    const [events, setEvents] = useState<CalendarEvent[]>([])
    const [meetingStatuses, setMeetingStatuses] = useState<Map<string, MeetingStatus>>(new Map())
    const [loading, setLoading] = useState(true)
    const [stoppingMeetingId, setStoppingMeetingId] = useState<string | null>(null)
    const [preBriefModalOpen, setPreBriefModalOpen] = useState(false)
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
    const [preBriefData, setPreBriefData] = useState<PreBriefResponse | null>(null)
    const [loadingPreBrief, setLoadingPreBrief] = useState(false)

    useEffect(() => {
        loadEvents()
    }, [])

    const loadEvents = async () => {
        try {
            setLoading(true)

            // Fetch both calendar events and active meetings
            const [eventsRes, meetingsRes] = await Promise.all([
                calendarApi.getEvents(),
                meetingsApi.list(1, 100) // Get recent meetings
            ])

            const data = eventsRes.data as any[]
            const mapped: CalendarEvent[] = data.map((e: any) => ({
                id: e.id,
                title: e.title || e.summary || "Toplantı",
                time: e.time || `${e.startTime || ""} - ${e.endTime || ""}`,
                date: e.date || (e.startDate ? new Date(e.startDate).toISOString().split("T")[0] : ""),
                attendees: e.attendees || [],
                description: e.description || "",
                subscribed: e.subscribed || false,
                meetUrl: e.meetUrl || ""
            }))
            setEvents(mapped)

            // Create a map of meetUrl -> meeting status for active/connecting meetings
            const meetingMap = new Map<string, MeetingStatus>()
            const meetings = meetingsRes.data?.meetings || []
            meetings.forEach((meeting: any) => {
                // Only track CONNECTING and ACTIVE meetings
                if (meeting.status === 'CONNECTING' || meeting.status === 'ACTIVE') {
                    meetingMap.set(meeting.meetUrl, {
                        meetingId: meeting.id,
                        meetUrl: meeting.meetUrl,
                        status: meeting.status
                    })
                }
            })
            setMeetingStatuses(meetingMap)
        } catch {
            setEvents([])
            setMeetingStatuses(new Map())
        } finally {
            setLoading(false)
        }
    }

    const handleStopBot = async (meetingId: string) => {
        try {
            setStoppingMeetingId(meetingId)
            await meetingsApi.stop(meetingId)
            // Reload events to refresh status
            await loadEvents()
        } catch {
            // Ignore
        } finally {
            setStoppingMeetingId(null)
        }
    }

    const handleViewPreBrief = async (eventId: string) => {
        try {
            setSelectedEventId(eventId)
            setLoadingPreBrief(true)
            setPreBriefModalOpen(true)
            const res = await calendarApi.getPreBrief(eventId)
            setPreBriefData(res.data)
        } catch {
            setPreBriefData(null)
        } finally {
            setLoadingPreBrief(false)
        }
    }

    // Group events by date for display
    const now = new Date()
    const weekStart = new Date(now)
    weekStart.setDate(now.getDate() - now.getDay() + 1)
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 6)

    const monthNames = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-up">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Takvim</h1>
                    <p className="text-muted-foreground">Google Calendar'ınızdan otomatik olarak senkronize edilir.</p>
                </div>
                <Button
                    onClick={loadEvents}
                    variant="outline"
                    className="rounded-xl border-border bg-white/50 gap-2"
                    disabled={loading}
                >
                    <CalendarIcon className="w-4 h-4" /> Yenile
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <Card className="md:col-span-2 border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden self-start">
                    <CardHeader className="border-b border-border/50 pb-6">
                        <CardTitle className="text-xl">Bu Hafta</CardTitle>
                        <CardDescription>
                            {weekStart.getDate()} {monthNames[weekStart.getMonth()]} - {weekEnd.getDate()} {monthNames[weekEnd.getMonth()]} {weekEnd.getFullYear()}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mb-4" />
                                <p className="text-sm text-muted-foreground">Takvim yükleniyor...</p>
                            </div>
                        ) : events.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <CalendarIcon className="w-8 h-8 text-muted-foreground opacity-20 mb-4" />
                                <p className="text-sm text-muted-foreground">Bu hafta planlanmış toplantı yok.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-border/50">
                                {events.map((event) => {
                                    const dateParts = event.date.split("-")
                                    const day = dateParts[2] || ""
                                    const monthIdx = parseInt(dateParts[1] || "1") - 1
                                    const monthShort = (monthNames[monthIdx] || "").substring(0, 3).toUpperCase()

                                    return (
                                        <div key={event.id} className="p-6 hover:bg-secondary/30 transition-colors flex items-start gap-6 group">
                                            <div className="flex flex-col items-center justify-center min-w-[60px] py-1 bg-secondary rounded-2xl">
                                                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-tighter">{monthShort}</span>
                                                <span className="text-xl font-bold leading-none">{day}</span>
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-bold text-lg mb-1">{event.title}</h3>
                                                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                                                    <span className="flex items-center gap-1.5 uppercase tracking-wider font-semibold text-[10px]">
                                                        <Clock className="w-3.5 h-3.5" /> {event.time}
                                                    </span>
                                                    <span className="flex items-center gap-1.5 uppercase tracking-wider font-semibold text-[10px]">
                                                        <Users className="w-3.5 h-3.5" /> {event.attendees.length} Katılımcı
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                {(() => {
                                                    const meetingStatus = event.meetUrl ? meetingStatuses.get(event.meetUrl) : null

                                                    if (meetingStatus?.status === 'ACTIVE') {
                                                        return (
                                                            <>
                                                                <div className="flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                                                    Bot Aktif
                                                                </div>
                                                                <Button
                                                                    onClick={() => handleStopBot(meetingStatus.meetingId)}
                                                                    disabled={stoppingMeetingId === meetingStatus.meetingId}
                                                                    size="sm"
                                                                    variant="destructive"
                                                                    className="h-7 px-3 rounded-xl text-[10px] font-bold uppercase tracking-wider gap-1.5"
                                                                >
                                                                    <Square className="w-3 h-3" />
                                                                    {stoppingMeetingId === meetingStatus.meetingId ? 'Durduruluyor...' : 'Durdur'}
                                                                </Button>
                                                            </>
                                                        )
                                                    }

                                                    if (meetingStatus?.status === 'CONNECTING') {
                                                        return (
                                                            <>
                                                                <div className="flex items-center gap-1.5 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                                                    <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
                                                                    Bot Katılıyor
                                                                </div>
                                                                <Button
                                                                    onClick={() => handleStopBot(meetingStatus.meetingId)}
                                                                    disabled={stoppingMeetingId === meetingStatus.meetingId}
                                                                    size="sm"
                                                                    variant="destructive"
                                                                    className="h-7 px-3 rounded-xl text-[10px] font-bold uppercase tracking-wider gap-1.5"
                                                                >
                                                                    <Square className="w-3 h-3" />
                                                                    {stoppingMeetingId === meetingStatus.meetingId ? 'Durduruluyor...' : 'Durdur'}
                                                                </Button>
                                                            </>
                                                        )
                                                    }

                                                    if (!event.meetUrl) {
                                                        return (
                                                            <div className="flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                                                <Video className="w-3 h-3" /> Meet Linki Yok
                                                            </div>
                                                        )
                                                    }

                                                    // Has meetUrl but no active meeting - bot will auto-join at meeting time
                                                    return (
                                                        <>
                                                            <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                                                <Video className="w-3 h-3" /> Otomatik Katılım
                                                            </div>
                                                            <Button
                                                                onClick={() => handleViewPreBrief(event.id)}
                                                                size="sm"
                                                                variant="outline"
                                                                className="h-7 px-3 rounded-xl text-[10px] font-bold uppercase tracking-wider gap-1.5"
                                                            >
                                                                <FileText className="w-3 h-3" />
                                                                Ön Raporu Gör
                                                            </Button>
                                                        </>
                                                    )
                                                })()}
                                                <Button variant="ghost" size="icon" className="rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <ChevronRight className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <Card className="border-none shadow-xl bg-foreground text-background rounded-3xl overflow-hidden p-6">
                        <CardHeader className="p-0 mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-4">
                                <CalendarIcon className="w-6 h-6 text-white" />
                            </div>
                            <CardTitle className="text-white">Google Calendar</CardTitle>
                            <CardDescription className="text-white/60">Google ile giriş yaptığınız için otomatik bağlı.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-0 space-y-4">
                            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                                    <span className="text-sm font-medium">Senkronize</span>
                                </div>
                                <span className="text-[10px] font-bold uppercase text-white/40 tracking-wider">AKTIF</span>
                            </div>
                            <p className="text-xs text-white/50 leading-relaxed">
                                Etkinlikleriniz Google Calendar'dan otomatik olarak çekilir. Ashera botu Google Meet linki olan toplantılara otomatik olarak katılır.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Pre-Meeting Brief Modal */}
            <Dialog open={preBriefModalOpen} onOpenChange={setPreBriefModalOpen}>
                <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Ön Toplantı Raporu</DialogTitle>
                        <DialogDescription>
                            Bu toplantıya girecek katılımcılar ve geçmiş toplantılar hakkında AI tarafından hazırlanmış özet.
                        </DialogDescription>
                    </DialogHeader>

                    {loadingPreBrief ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mb-4" />
                            <p className="text-sm text-muted-foreground">Ön rapor hazırlanıyor...</p>
                        </div>
                    ) : !preBriefData?.available ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <FileText className="w-12 h-12 text-muted-foreground opacity-20 mb-4" />
                            <p className="text-sm text-muted-foreground">
                                {preBriefData?.message || "İlk toplantı - henüz ön rapor mevcut değil"}
                            </p>
                        </div>
                    ) : preBriefData?.brief ? (
                        <div className="space-y-6">
                            {/* Attendees Section */}
                            {preBriefData.brief.attendees.length > 0 && (
                                <div>
                                    <h3 className="font-bold text-lg mb-3">Katılımcılar</h3>
                                    <div className="space-y-3">
                                        {preBriefData.brief.attendees.map((attendee, idx) => (
                                            <div key={idx} className="p-4 bg-secondary/30 rounded-xl">
                                                <div className="flex items-start justify-between">
                                                    <div>
                                                        <p className="font-semibold">{attendee.name}</p>
                                                        <p className="text-sm text-muted-foreground">{attendee.email}</p>
                                                        {attendee.company && (
                                                            <p className="text-sm text-muted-foreground mt-1">
                                                                {attendee.title ? `${attendee.title} @ ${attendee.company}` : attendee.company}
                                                            </p>
                                                        )}
                                                    </div>
                                                    {attendee.lastInteraction && (
                                                        <Badge variant="outline" className="text-xs">
                                                            Son: {attendee.lastInteraction}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Past Meetings Section */}
                            {preBriefData.brief.pastMeetings.length > 0 && (
                                <div>
                                    <h3 className="font-bold text-lg mb-3">Geçmiş Toplantılar</h3>
                                    <div className="space-y-3">
                                        {preBriefData.brief.pastMeetings.map((meeting, idx) => (
                                            <div key={idx} className="p-4 bg-secondary/30 rounded-xl">
                                                <div className="flex items-start justify-between mb-2">
                                                    <p className="text-sm font-medium text-muted-foreground">{meeting.date}</p>
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="outline" className="text-xs">
                                                            {meeting.sentiment}
                                                        </Badge>
                                                        <Badge variant="outline" className="text-xs">
                                                            Skor: {meeting.salesScore}/10
                                                        </Badge>
                                                    </div>
                                                </div>
                                                <p className="text-sm">{meeting.summary}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Key Insights Section */}
                            {preBriefData.brief.keyInsights.length > 0 && (
                                <div>
                                    <h3 className="font-bold text-lg mb-3">Önemli Çıkarımlar</h3>
                                    <div className="space-y-2">
                                        {preBriefData.brief.keyInsights.map((insight, idx) => (
                                            <div key={idx} className="flex items-start gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                                                <p className="text-sm flex-1">{insight}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Recommendations Section */}
                            {preBriefData.brief.recommendations.length > 0 && (
                                <div>
                                    <h3 className="font-bold text-lg mb-3">Öneriler</h3>
                                    <div className="space-y-2">
                                        {preBriefData.brief.recommendations.map((rec, idx) => (
                                            <div key={idx} className="flex items-start gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2" />
                                                <p className="text-sm flex-1">{rec}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="pt-4 border-t border-border/50">
                                <p className="text-xs text-muted-foreground text-center">
                                    Oluşturulma: {new Date(preBriefData.brief.generatedAt).toLocaleString('tr-TR')}
                                </p>
                            </div>
                        </div>
                    ) : null}
                </DialogContent>
            </Dialog>
        </div>
    )
}
