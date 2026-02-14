"use client"

import { createPortal } from "react-dom"
import { useTools } from "@/lib/tool-context"
import { usePictureInPicture } from "@/lib/use-pip"
import { MeetingStart } from "@/components/dashboard/meeting-start"
import { Transcripts } from "@/components/dashboard/transcripts"
import { CalendarView } from "@/components/dashboard/calendar-view"
import { ReportsView } from "@/components/dashboard/reports-view"
import { PreMeetingBrief } from "@/components/dashboard/pre-meeting-brief"
import { LiveBrief } from "@/components/dashboard/live-brief"
import { JiraView } from "@/components/dashboard/jira-view"
import { SlackView } from "@/components/dashboard/slack-view"
import { SettingsView } from "@/components/dashboard/settings-view"
import { ApiKeyGuard } from "@/components/dashboard/api-key-guard"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Zap, Mail, User, Shield, Calendar, LogOut } from "lucide-react"
import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"

function DashboardContent() {
    const { activeTab, setActiveTab, tools, meetingStatus, user, logout } = useTools()
    const router = useRouter()
    const searchParams = useSearchParams()
    const { isSupported: isPipSupported, isPipOpen, pipContainer, openPiP, closePiP } = usePictureInPicture()
    const [showSlackSuccess, setShowSlackSuccess] = useState(false)

    const isLiveBriefEnabled = tools.find(t => t.id === "live-brief")?.enabled
    const showLiveBrief = isLiveBriefEnabled && meetingStatus === "active"

    // Check for Slack OAuth success
    useEffect(() => {
        const slack = searchParams.get("slack")
        const team = searchParams.get("team")

        if (slack === "connected" && team) {
            setActiveTab("slack")
            setShowSlackSuccess(true)

            // Clear notification after 5 seconds
            setTimeout(() => setShowSlackSuccess(false), 5000)

            // Clean URL
            router.replace("/dashboard")
        } else if (slack === "error") {
            setActiveTab("slack")
            router.replace("/dashboard")
        }
    }, [searchParams, setActiveTab, router])

    // Close PiP when meeting ends
    useEffect(() => {
        if (meetingStatus !== "active" && isPipOpen) {
            closePiP()
        }
    }, [meetingStatus, isPipOpen, closePiP])

    const handleOpenPiP = async () => {
        await openPiP({ width: 380, height: 520 })
    }

    const renderActiveScreen = () => {
        switch (activeTab) {
            case "meeting":
                return (
                    <MeetingStart
                        showPipButton={!!showLiveBrief && isPipSupported && !isPipOpen}
                        onOpenPiP={handleOpenPiP}
                        isPipOpen={isPipOpen}
                        canOpenPiP={!!isLiveBriefEnabled && isPipSupported && !isPipOpen}
                    />
                )
            case "transcripts":
                return <Transcripts />
            case "calendar":
                return <CalendarView />
            case "reports":
                return <ReportsView />
            case "live-brief":
                return (
                    <div className="max-w-5xl mx-auto space-y-8 animate-fade-up">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Live Brief</h1>
                            <p className="text-muted-foreground">Toplantı sırasında anlık AI önerileri ve duygu analizi.</p>
                        </div>
                        {meetingStatus === "active" ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                                        <span className="text-sm font-bold">Toplantı aktif - Live Brief çalışıyor</span>
                                    </div>
                                    <LiveBrief inline />
                                </Card>
                                {isPipSupported && !isPipOpen && (
                                    <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden p-6 self-start">
                                        <h3 className="text-sm font-bold mb-2">Mini Pencere</h3>
                                        <p className="text-xs text-muted-foreground mb-4">
                                            Live Brief'i Google Meet ekranında köşede görmek için mini pencereye taşıyın.
                                        </p>
                                        <Button onClick={handleOpenPiP} className="w-full rounded-2xl gap-2 font-bold">
                                            <Zap className="w-4 h-4" />
                                            Köşeye Sabitle
                                        </Button>
                                    </Card>
                                )}
                                {isPipOpen && (
                                    <Card className="border-none shadow-xl bg-blue-50/70 backdrop-blur-md rounded-3xl overflow-hidden p-6 self-start">
                                        <div className="flex items-center gap-3">
                                            <Zap className="w-5 h-5 text-blue-600" />
                                            <div>
                                                <p className="text-sm font-bold text-blue-800">Mini pencere aktif</p>
                                                <p className="text-xs text-blue-600">Live Brief Google Meet ekranında görünüyor.</p>
                                            </div>
                                        </div>
                                    </Card>
                                )}
                            </div>
                        ) : (
                            <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden p-12 text-center">
                                <div className="flex flex-col items-center gap-4">
                                    <div className="w-16 h-16 rounded-3xl bg-secondary flex items-center justify-center">
                                        <Zap className="w-8 h-8 text-muted-foreground opacity-20" />
                                    </div>
                                    <h2 className="text-xl font-bold">Toplantı başlatıldığında aktif olacak</h2>
                                    <p className="text-sm text-muted-foreground max-w-md">
                                        Live Brief, aktif bir toplantı sırasında AI destekli anlık öneriler, risk uyarıları ve fırsat bildirimleri sunar.
                                        Toplantı başlatmak için Manuel Toplantı sekmesine gidin.
                                    </p>
                                    <Button onClick={() => setActiveTab("meeting")} variant="outline" className="rounded-xl font-bold mt-2">
                                        Toplantı Başlat
                                    </Button>
                                </div>
                            </Card>
                        )}
                    </div>
                )
            case "crm":
                return (
                    <ApiKeyGuard toolId="crm" toolName="CRM">
                        <PreMeetingBrief />
                    </ApiKeyGuard>
                )
            case "jira":
                return <JiraView />
            case "slack":
                return <SlackView showSuccess={showSlackSuccess} />
            case "profile": {
                const userInitials = user?.name
                    ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
                    : "?"
                const memberSince = user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString("tr-TR", { year: "numeric", month: "long", day: "numeric" })
                    : null

                const handleLogout = () => {
                    logout()
                    router.push("/demo")
                }

                return (
                    <div className="max-w-2xl mx-auto space-y-8 animate-fade-up">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Profil</h1>
                            <p className="text-muted-foreground">Google hesap bilgileriniz ve hesap ayarlarınız.</p>
                        </div>

                        {/* Profile Card */}
                        <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden">
                            <div className="h-24 bg-gradient-to-r from-foreground to-foreground/80" />
                            <div className="px-8 pb-8">
                                <div className="-mt-10">
                                    <div className="w-20 h-20 rounded-2xl border-4 border-white shadow-lg bg-foreground text-background flex items-center justify-center text-2xl font-bold">
                                        {userInitials}
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <h2 className="text-xl font-bold">{user?.name || "Kullanıcı"}</h2>
                                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                                </div>
                            </div>
                        </Card>

                        {/* Account Details */}
                        <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden p-8">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-6">Hesap Bilgileri</h3>
                            <div className="space-y-5">
                                <div className="flex items-center gap-4 p-4 bg-secondary/30 rounded-2xl">
                                    <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center">
                                        <User className="w-5 h-5 text-foreground/60" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Ad Soyad</p>
                                        <p className="text-sm font-medium">{user?.name || "-"}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-4 bg-secondary/30 rounded-2xl">
                                    <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center">
                                        <Mail className="w-5 h-5 text-foreground/60" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">E-posta</p>
                                        <p className="text-sm font-medium">{user?.email || "-"}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-4 bg-secondary/30 rounded-2xl">
                                    <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center">
                                        <Shield className="w-5 h-5 text-foreground/60" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Giriş Yöntemi</p>
                                        <p className="text-sm font-medium">{user?.googleId ? "Google Hesabı" : "Demo Hesap"}</p>
                                    </div>
                                </div>
                                {memberSince && (
                                    <div className="flex items-center gap-4 p-4 bg-secondary/30 rounded-2xl">
                                        <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center">
                                            <Calendar className="w-5 h-5 text-foreground/60" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Üyelik Tarihi</p>
                                            <p className="text-sm font-medium">{memberSince}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* Logout */}
                        <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden p-8">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-sm font-bold">Oturumu Kapat</h3>
                                    <p className="text-xs text-muted-foreground">Hesabınızdan güvenli bir şekilde çıkış yapın.</p>
                                </div>
                                <Button onClick={handleLogout} variant="outline" className="rounded-2xl gap-2 font-bold text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700">
                                    <LogOut className="w-4 h-4" />
                                    Çıkış Yap
                                </Button>
                            </div>
                        </Card>
                    </div>
                )
            }
            case "settings":
                return <SettingsView showSlackSuccess={showSlackSuccess} />
            default:
                return (
                    <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-4 animate-fade-up">
                        <div className="w-16 h-16 rounded-3xl bg-secondary flex items-center justify-center mb-2">
                            <Zap className="w-8 h-8 text-muted-foreground opacity-20" />
                        </div>
                        <h2 className="text-xl font-bold">Bu modül üzerinde çalışıyoruz</h2>
                        <p className="text-sm text-muted-foreground max-w-xs">{activeTab.toUpperCase()} entegrasyonu çok yakında aktif olacak.</p>
                        <Button onClick={() => setActiveTab("settings")} variant="outline" className="rounded-xl font-bold">
                            Ayarları Yapılandır
                        </Button>
                    </div>
                )
        }
    }

    return (
        <div className="relative">
            {renderActiveScreen()}

            {/* Live Brief in PiP Window - rendered via portal */}
            {showLiveBrief && isPipOpen && pipContainer && createPortal(
                <LiveBrief pipMode />,
                pipContainer
            )}

            {/* Slack Notification */}
            {tools.find(t => t.id === "slack")?.enabled && meetingStatus === "idle" && (
                <div className="fixed bottom-6 left-[calc(18rem+24px)] z-40 animate-slide-in-right">
                    <Card className="p-4 border-none shadow-2xl bg-white/90 backdrop-blur-2xl rounded-2xl border-l-4 border-blue-500 flex items-center gap-4">
                        <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
                            <Zap className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase">Slack Entegrasyonu</p>
                            <p className="text-xs font-medium">Toplantı özeti #general kanalına hazır.</p>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    )
}

export default function DashboardPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Yükleniyor...</div>}>
            <DashboardContent />
        </Suspense>
    )
}
