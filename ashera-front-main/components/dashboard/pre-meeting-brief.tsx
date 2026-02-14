"use client"

import { useState, useEffect } from "react"
import { crmApi } from "@/lib/api"
import { useTools } from "@/lib/tool-context"
import { CRMContact } from "@/lib/mock-data"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Database, User, ShieldAlert, History, FileText, Zap, Loader2 } from "lucide-react"

interface PreMeetingBriefData {
    risks: string
    opportunities: string
    history: string[]
    confidenceScore: number
}

export function PreMeetingBrief() {
    const { tools } = useTools()
    const isCRMEnabled = tools.find(t => t.id === "crm")?.enabled

    const [contacts, setContacts] = useState<CRMContact[]>([])
    const [brief, setBrief] = useState<PreMeetingBriefData | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            setLoading(true)
            const contactsRes = await crmApi.getContacts()
            const data = contactsRes.data as any[]
            const mapped: CRMContact[] = data.map((c: any) => ({
                id: c.id,
                name: c.name || "—",
                company: c.company || "—",
                title: c.title || "—",
                dealSize: c.dealSize || "—",
                history: c.history || []
            }))
            setContacts(mapped)

            // Load pre-meeting brief for first contact
            if (mapped.length > 0) {
                try {
                    const briefRes = await crmApi.getPreMeetingBrief(mapped[0].id)
                    const b = briefRes.data as any
                    setBrief({
                        risks: b.risks || b.riskAnalysis || "Risk verisi bulunamadı.",
                        opportunities: b.opportunities || "Fırsat verisi bulunamadı.",
                        history: b.history || mapped[0].history || [],
                        confidenceScore: b.confidenceScore ?? 75
                    })
                } catch {
                    // Use fallback brief
                    setBrief({
                        risks: isCRMEnabled
                            ? "CRM verileri analiz ediliyor..."
                            : "Arşiv verileri analiz ediliyor...",
                        opportunities: "Fırsat analizi için daha fazla toplantı verisi gerekiyor.",
                        history: mapped[0].history || [],
                        confidenceScore: 75
                    })
                }
            }
        } catch {
            setContacts([])
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground">CRM verileri yükleniyor...</p>
            </div>
        )
    }

    const customer = contacts[0]

    if (!customer) {
        return (
            <div className="max-w-5xl mx-auto space-y-8 animate-fade-up">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Toplantı Ön Hazırlık</h1>
                    <p className="text-muted-foreground">Henüz CRM verisi bulunamadı.</p>
                </div>
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                        <Database className="w-8 h-8 text-muted-foreground opacity-20" />
                    </div>
                    <h3 className="text-lg font-bold mb-2">CRM Verisi Yok</h3>
                    <p className="text-sm text-muted-foreground max-w-xs">CRM entegrasyonunuzu yapılandırarak müşteri bilgilerini otomatik çekin.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-up">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Toplantı Ön Hazırlık</h1>
                    <p className="text-muted-foreground">
                        {isCRMEnabled
                            ? "CRM verileri ile zenginleştirilmiş müşteri profili."
                            : "Geçmiş toplantı arşivinden türetilmiş müşteri analizi."}
                    </p>
                </div>
                <div className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider ${isCRMEnabled ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"
                    }`}>
                    {isCRMEnabled ? "CRM Modu Aktif" : "Arşiv Modu Aktif"}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden self-start">
                    <CardHeader className="bg-foreground text-background">
                        <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-4">
                            <User className="w-6 h-6 text-white" />
                        </div>
                        <CardTitle className="text-white">{customer.name}</CardTitle>
                        <CardDescription className="text-white/60">{customer.company} - {customer.title}</CardDescription>
                    </CardHeader>
                    <CardContent className="p-6 space-y-4">
                        <div className="space-y-1">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Potansiyel Değer</p>
                            <p className="text-lg font-bold">{customer.dealSize}</p>
                        </div>
                        <div className="p-3 bg-secondary/50 rounded-2xl border border-border/50">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase mb-2">Güven Skoru</p>
                            <div className="flex items-center gap-2">
                                <div className="flex-1 h-1.5 bg-white rounded-full overflow-hidden">
                                    <div className="h-full bg-green-500 rounded-full" style={{ width: `${brief?.confidenceScore ?? 75}%` }} />
                                </div>
                                <span className="text-[10px] font-bold">%{brief?.confidenceScore ?? 75}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="md:col-span-2 space-y-6">
                    <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden">
                        <CardHeader className="border-b border-border/50 flex flex-row items-center justify-between">
                            <div className="flex items-center gap-2">
                                {isCRMEnabled ? <Database className="w-5 h-5 text-blue-600" /> : <FileText className="w-5 h-5 text-purple-600" />}
                                <CardTitle className="text-lg">Kritik Bilgiler</CardTitle>
                            </div>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase">AI Analiz</span>
                        </CardHeader>
                        <CardContent className="p-8 space-y-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                        <ShieldAlert className="w-3.5 h-3.5" /> Risk Alanları
                                    </h4>
                                    <p className="text-sm font-medium leading-relaxed">
                                        {brief?.risks || "Risk analizi bekleniyor..."}
                                    </p>
                                </div>
                                <div className="space-y-3">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                        <Zap className="w-3.5 h-3.5" /> Fırsatlar
                                    </h4>
                                    <p className="text-sm font-medium leading-relaxed">
                                        {brief?.opportunities || "Fırsat analizi bekleniyor..."}
                                    </p>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-border/50 space-y-4">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                    <History className="w-3.5 h-3.5" /> {isCRMEnabled ? "CRM Geçmişi" : "Toplantı Arşivi Özetleri"}
                                </h4>
                                <div className="space-y-3">
                                    {(brief?.history || customer.history || []).map((item, idx) => (
                                        <div key={idx} className="p-4 bg-secondary/50 rounded-2xl flex items-start gap-4">
                                            <div className="w-2 h-2 rounded-full bg-foreground/20 mt-1.5 flex-shrink-0" />
                                            <p className="text-sm text-foreground/80 leading-relaxed italic">"{item}"</p>
                                        </div>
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
