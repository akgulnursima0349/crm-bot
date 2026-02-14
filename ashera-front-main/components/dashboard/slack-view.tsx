"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { slackApi } from "@/lib/api"
import {
    MessageSquare,
    ExternalLink,
    CheckCircle2,
    Loader2,
    Sparkles,
    Users,
    BarChart3,
    Zap,
    AlertCircle,
} from "lucide-react"

interface SlackViewProps {
    showSuccess?: boolean
}

export function SlackView({ showSuccess = false }: SlackViewProps = {}) {
    const [workspace, setWorkspace] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [connecting, setConnecting] = useState(false)
    const [disconnecting, setDisconnecting] = useState(false)

    useEffect(() => {
        fetchWorkspace()
    }, [])

    const fetchWorkspace = async () => {
        try {
            setLoading(true)
            const res = await slackApi.getWorkspace()
            setWorkspace(res.data.workspace)
        } catch (error) {
            console.error("Failed to fetch workspace:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleConnect = async () => {
        try {
            setConnecting(true)
            const res = await slackApi.getOAuthUrl()
            window.location.href = res.data.url
        } catch (error) {
            console.error("Failed to get OAuth URL:", error)
            setConnecting(false)
        }
    }

    const handleDisconnect = async () => {
        try {
            setDisconnecting(true)
            await slackApi.disconnectWorkspace()
            setWorkspace(null)
        } catch (error) {
            console.error("Failed to disconnect:", error)
        } finally {
            setDisconnecting(false)
        }
    }

    if (loading) {
        return (
            <div className="max-w-5xl mx-auto space-y-8 animate-fade-up">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Slack AI Bot</h1>
                    <p className="text-muted-foreground">Slack workspace'inizde AI destekli sohbet botu.</p>
                </div>
                <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl p-12 text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-muted-foreground" />
                    <p className="text-sm text-muted-foreground mt-4">Yükleniyor...</p>
                </Card>
            </div>
        )
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-up">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Slack AI Bot</h1>
                <p className="text-muted-foreground">
                    Slack workspace'inizde doğal dilde konuşabileceğiniz, toplantı ve satış bilgilerinizi sorgulayabileceğiniz AI bot.
                </p>
            </div>

            {/* Success Notification */}
            {showSuccess && (
                <Card className="border-none shadow-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-md rounded-3xl overflow-hidden animate-fade-up">
                    <div className="p-6 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-green-600 text-white flex items-center justify-center">
                            <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-lg text-green-900">Slack Bot Başarıyla Bağlandı! 🎉</h3>
                            <p className="text-sm text-green-700">Artık Slack'te bot'a DM atarak sohbet edebilirsiniz.</p>
                        </div>
                    </div>
                </Card>
            )}

            {/* Connection Status */}
            {workspace ? (
                <>
                    {/* Connected Card */}
                    <Card className="border-none shadow-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 backdrop-blur-md rounded-3xl overflow-hidden">
                        <div className="p-8">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-600 to-emerald-600 text-white flex items-center justify-center">
                                        <CheckCircle2 className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-xl font-bold">{workspace.teamName}</h2>
                                            <Badge className="bg-green-500 text-white rounded-full">Bağlı</Badge>
                                        </div>
                                        <p className="text-sm text-muted-foreground">Slack Bot aktif ve çalışıyor</p>
                                    </div>
                                </div>
                                <Button
                                    onClick={handleDisconnect}
                                    disabled={disconnecting}
                                    variant="outline"
                                    className="rounded-xl font-bold border-red-200 text-red-600 hover:bg-red-50"
                                >
                                    {disconnecting ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Kesiliyor...
                                        </>
                                    ) : (
                                        "Bağlantıyı Kes"
                                    )}
                                </Button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-white/50 rounded-2xl p-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                            <MessageSquare className="w-4 h-4 text-blue-600" />
                                        </div>
                                        <h3 className="text-xs font-bold uppercase tracking-wider">Doğal Dil</h3>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Bot'a normal konuşur gibi soru sorun
                                    </p>
                                </div>

                                <div className="bg-white/50 rounded-2xl p-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                                            <BarChart3 className="w-4 h-4 text-purple-600" />
                                        </div>
                                        <h3 className="text-xs font-bold uppercase tracking-wider">Rapor Erişimi</h3>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Toplantı ve satış raporlarına anında ulaşın
                                    </p>
                                </div>

                                <div className="bg-white/50 rounded-2xl p-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                                            <Sparkles className="w-4 h-4 text-green-600" />
                                        </div>
                                        <h3 className="text-xs font-bold uppercase tracking-wider">AI Powered</h3>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Akıllı cevaplar ve içerik önerileri
                                    </p>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* How to Use */}
                    <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden">
                        <div className="p-8">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <Zap className="w-5 h-5 text-blue-600" />
                                Nasıl Kullanılır?
                            </h3>
                            <div className="space-y-4">
                                <div className="flex gap-4">
                                    <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                                        1
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm">Slack'te Bot'u Bul</h4>
                                        <p className="text-xs text-muted-foreground">
                                            Slack workspace'inizde sol menüden <strong>Apps</strong> bölümünü açın ve <strong>Ashera</strong> botunu bulun.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-4">
                                    <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                                        2
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm">DM Gönderin veya Kanala Ekleyin</h4>
                                        <p className="text-xs text-muted-foreground">
                                            Bot'a direkt mesaj atabilir veya bir kanala ekleyip <code className="bg-secondary px-1 py-0.5 rounded">@Ashera</code> yazarak mention edebilirsiniz.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-4">
                                    <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                                        3
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm">Soru Sorun</h4>
                                        <p className="text-xs text-muted-foreground mb-2">
                                            Toplantılarınız ve satış verileriniz hakkında doğal dilde soru sorun:
                                        </p>
                                        <div className="space-y-1.5">
                                            <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 text-xs">
                                                💬 "Son 3 toplantımdaki satış skorları nedir?"
                                            </div>
                                            <div className="bg-purple-50 border border-purple-200 rounded-lg px-3 py-2 text-xs">
                                                💬 "Bu haftaki toplantılarımın özetini ver"
                                            </div>
                                            <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-xs">
                                                💬 "En yüksek satış skoru olan toplantı hangisi?"
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Features */}
                    <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden">
                        <div className="p-8">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-purple-600" />
                                Özellikler
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="font-bold text-sm">Toplantı Sorguları</h4>
                                        <p className="text-xs text-muted-foreground">
                                            Geçmiş toplantılarınızı, özet ve sonuçlarını sorgulayın
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="font-bold text-sm">Satış Skorları</h4>
                                        <p className="text-xs text-muted-foreground">
                                            Toplantı bazlı satış skorlarına ve analizlere ulaşın
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="font-bold text-sm">Rapor Özeti</h4>
                                        <p className="text-xs text-muted-foreground">
                                            Detaylı rapor özetleri ve next steps bilgisi
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="font-bold text-sm">Ekip İşbirliği</h4>
                                        <p className="text-xs text-muted-foreground">
                                            Ekip üyeleriyle kanallarda bilgi paylaşımı
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="font-bold text-sm">Otomatik User Mapping</h4>
                                        <p className="text-xs text-muted-foreground">
                                            Email bazlı otomatik kullanıcı eşleştirme
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="font-bold text-sm">Çoklu Workspace</h4>
                                        <p className="text-xs text-muted-foreground">
                                            Her workspace bağımsız olarak kullanabilir
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>
                </>
            ) : (
                <>
                    {/* Not Connected Card */}
                    <Card className="border-none shadow-xl bg-gradient-to-br from-purple-500/10 to-blue-500/10 backdrop-blur-md rounded-3xl overflow-hidden">
                        <div className="p-8 text-center">
                            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-purple-600 to-blue-600 text-white flex items-center justify-center mx-auto mb-6">
                                <MessageSquare className="w-10 h-10" />
                            </div>
                            <h2 className="text-2xl font-bold mb-3">Slack Workspace Bağlantısı</h2>
                            <p className="text-muted-foreground max-w-md mx-auto mb-6">
                                Ashera AI Bot'u Slack workspace'inize bağlayarak doğal dilde sohbet etmeye başlayın.
                                Toplantı raporları, satış skorları ve daha fazlası için bot'a soru sorun.
                            </p>

                            <Button
                                onClick={handleConnect}
                                disabled={connecting}
                                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 rounded-xl font-bold gap-2 h-12 px-8"
                            >
                                {connecting ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Yönlendiriliyor...
                                    </>
                                ) : (
                                    <>
                                        <ExternalLink className="w-5 h-5" />
                                        Connect to Slack
                                    </>
                                )}
                            </Button>

                            <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-4 text-left max-w-md mx-auto">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="text-sm font-bold text-blue-900 mb-1">OAuth ile Güvenli Bağlantı</h4>
                                        <p className="text-xs text-blue-700">
                                            Slack'in resmi OAuth 2.0 yöntemiyle bağlanıyorsunuz. Ashera hiçbir zaman şifrenizi görmez.
                                            Workspace admin'i iseniz tüm ekibiniz için kurulum yapabilirsiniz.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Features Preview */}
                    <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden">
                        <div className="p-8">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-purple-600" />
                                Bot ile Neler Yapabilirsiniz?
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-blue-50 rounded-2xl p-4">
                                    <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center mb-3">
                                        <MessageSquare className="w-5 h-5" />
                                    </div>
                                    <h4 className="font-bold text-sm mb-2">Doğal Dil Sorguları</h4>
                                    <p className="text-xs text-muted-foreground">
                                        "Bu ayki toplantılarımın satış skorları ne?" gibi sorular sorun
                                    </p>
                                </div>

                                <div className="bg-purple-50 rounded-2xl p-4">
                                    <div className="w-10 h-10 rounded-xl bg-purple-500 text-white flex items-center justify-center mb-3">
                                        <BarChart3 className="w-5 h-5" />
                                    </div>
                                    <h4 className="font-bold text-sm mb-2">Rapor & Analiz</h4>
                                    <p className="text-xs text-muted-foreground">
                                        Toplantı raporlarına ve detaylı analizlere hızlıca ulaşın
                                    </p>
                                </div>

                                <div className="bg-green-50 rounded-2xl p-4">
                                    <div className="w-10 h-10 rounded-xl bg-green-500 text-white flex items-center justify-center mb-3">
                                        <Users className="w-5 h-5" />
                                    </div>
                                    <h4 className="font-bold text-sm mb-2">Ekip İşbirliği</h4>
                                    <p className="text-xs text-muted-foreground">
                                        Kanallarda ekip üyeleriyle bilgi paylaşımı yapın
                                    </p>
                                </div>
                            </div>
                        </div>
                    </Card>
                </>
            )}
        </div>
    )
}
