"use client"

import { useState, useEffect } from "react"
import { reportsApi, jiraApi, notionApi } from "@/lib/api"
import { useTools } from "@/lib/tool-context"
import { Report } from "@/lib/mock-data"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
    FileText,
    TrendingUp,
    AlertTriangle,
    Smile,
    ArrowRight,
    ArrowLeft,
    Briefcase,
    BookOpen,
    Share2,
    Loader2
} from "lucide-react"

interface BackendReport extends Report {
    transcriptTitle?: string
    transcriptDate?: string
    createdAt?: string
}

export function ReportsView() {
    const { tools } = useTools()
    const [reports, setReports] = useState<BackendReport[]>([])
    const [selectedReport, setSelectedReport] = useState<BackendReport | null>(null)
    const [loading, setLoading] = useState(true)
    const [jiraLoading, setJiraLoading] = useState(false)
    const [notionLoading, setNotionLoading] = useState(false)

    const isJiraEnabled = tools.find(t => t.id === "jira")?.enabled
    const isNotionEnabled = tools.find(t => t.id === "notion")?.enabled

    useEffect(() => {
        loadReports()
    }, [])

    const loadReports = async () => {
        try {
            setLoading(true)
            const res = await reportsApi.list()
            const data = res.data as any[]
            const mapped: BackendReport[] = data.map((r: any) => ({
                id: r.id,
                transcriptId: r.transcriptId || "",
                summary: r.summary || "",
                salesScore: r.salesScore ?? 0,
                riskAnalysis: r.riskAnalysis || "",
                sentiment: r.sentiment || "Neutral",
                nextSteps: r.nextSteps || [],
                transcriptTitle: r.transcript?.title || r.meeting?.title || "Toplantı Raporu",
                transcriptDate: r.transcript?.date || (r.createdAt ? new Date(r.createdAt).toISOString().split("T")[0] : ""),
                createdAt: r.createdAt
            }))
            setReports(mapped)
        } catch {
            setReports([])
        } finally {
            setLoading(false)
        }
    }

    const handleSelectReport = async (report: BackendReport) => {
        try {
            const res = await reportsApi.getById(report.id)
            const r = res.data as any
            setSelectedReport({
                id: r.id,
                transcriptId: r.transcriptId || "",
                summary: r.summary || "",
                salesScore: r.salesScore ?? 0,
                riskAnalysis: r.riskAnalysis || "",
                sentiment: r.sentiment || "Neutral",
                nextSteps: r.nextSteps || [],
                transcriptTitle: r.transcript?.title || report.transcriptTitle,
                transcriptDate: r.transcript?.date || report.transcriptDate,
                createdAt: r.createdAt
            })
        } catch {
            setSelectedReport(report)
        }
    }

    const handleJiraExport = async () => {
        if (!selectedReport) return
        setJiraLoading(true)
        try {
            await jiraApi.createFromReport(
                selectedReport.id,
                selectedReport.nextSteps,
                selectedReport.transcriptTitle || "Toplantı"
            )
            alert("Jira görevleri oluşturuldu!")
        } catch {
            alert("Jira görevleri oluşturulamadı.")
        } finally {
            setJiraLoading(false)
        }
    }

    const handleNotionExport = async () => {
        if (!selectedReport) return
        setNotionLoading(true)
        try {
            await notionApi.exportReport({
                title: selectedReport.transcriptTitle || "Toplantı Raporu",
                summary: selectedReport.summary,
                salesScore: selectedReport.salesScore,
                riskAnalysis: selectedReport.riskAnalysis,
                sentiment: selectedReport.sentiment,
                nextSteps: selectedReport.nextSteps
            })
            alert("Notion'a aktarıldı!")
        } catch {
            alert("Notion aktarımı başarısız.")
        } finally {
            setNotionLoading(false)
        }
    }

    if (selectedReport) {
        return (
            <div className="space-y-6 animate-fade-in max-w-5xl mx-auto pb-20">
                <Button
                    variant="ghost"
                    onClick={() => setSelectedReport(null)}
                    className="hover:bg-transparent -ml-2 text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Raporlara Dön
                </Button>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Analiz Raporu</h1>
                        <p className="text-muted-foreground mt-1">{selectedReport.transcriptTitle}</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {isJiraEnabled && (
                            <Button
                                variant="outline"
                                onClick={handleJiraExport}
                                disabled={jiraLoading}
                                className="rounded-xl border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 gap-2"
                            >
                                {jiraLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Briefcase className="w-4 h-4" />}
                                Jira'ya Görev Oluştur
                            </Button>
                        )}
                        {isNotionEnabled && (
                            <Button
                                variant="outline"
                                onClick={handleNotionExport}
                                disabled={notionLoading}
                                className="rounded-xl border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 gap-2"
                            >
                                {notionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
                                Notion'a Aktar
                            </Button>
                        )}
                        <Button className="rounded-xl bg-foreground text-background gap-2">
                            <Share2 className="w-4 h-4" /> Paylaş
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="border-none shadow-lg bg-white/70 backdrop-blur-md rounded-3xl p-6 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                            <TrendingUp className="w-8 h-8 text-green-600" />
                        </div>
                        <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Satış Skoru</p>
                        <h2 className="text-5xl font-black mt-2">%{selectedReport.salesScore}</h2>
                        <p className="text-xs text-green-600 font-bold mt-2 uppercase">
                            {selectedReport.salesScore >= 70 ? "Gelişim Gösteriyor" : "İyileştirme Gerekli"}
                        </p>
                    </Card>

                    <Card className="border-none shadow-lg bg-white/70 backdrop-blur-md rounded-3xl p-6 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mb-4">
                            <AlertTriangle className="w-8 h-8 text-yellow-600" />
                        </div>
                        <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Risk Analizi</p>
                        <p className="text-sm font-medium mt-3 leading-relaxed">
                            {selectedReport.riskAnalysis}
                        </p>
                    </Card>

                    <Card className="border-none shadow-lg bg-white/70 backdrop-blur-md rounded-3xl p-6 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                            <Smile className="w-8 h-8 text-blue-600" />
                        </div>
                        <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Duygu Analizi</p>
                        <h2 className="text-2xl font-bold mt-2 uppercase tracking-tight">{selectedReport.sentiment}</h2>
                        <p className="text-xs text-muted-foreground mt-2 uppercase">Müşteri Genel Memnuniyeti</p>
                    </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
                    <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden min-h-[300px]">
                        <CardHeader className="border-b border-border/50">
                            <CardTitle className="text-lg">Yönetici Özeti</CardTitle>
                        </CardHeader>
                        <CardContent className="p-8">
                            <p className="text-base leading-relaxed text-foreground/80">
                                {selectedReport.summary}
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden min-h-[300px]">
                        <CardHeader className="border-b border-border/50">
                            <CardTitle className="text-lg">Sıradaki Adımlar (Action Items)</CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 space-y-4">
                            {selectedReport.nextSteps.map((step, idx) => (
                                <div key={idx} className="flex items-start gap-4 group">
                                    <div className="w-6 h-6 rounded-lg bg-foreground text-background flex items-center justify-center flex-shrink-0 mt-0.5 text-[10px] font-bold">
                                        {idx + 1}
                                    </div>
                                    <p className="text-sm font-medium pt-0.5">{step}</p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-up">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Raporlar</h1>
                    <p className="text-muted-foreground">Toplantılarınızın derinlemesine analizi.</p>
                </div>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground">Raporlar yükleniyor...</p>
                </div>
            ) : reports.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                        <FileText className="w-8 h-8 text-muted-foreground opacity-20" />
                    </div>
                    <h3 className="text-lg font-bold mb-2">Henüz rapor yok</h3>
                    <p className="text-sm text-muted-foreground max-w-xs">Toplantı bittiğinde AI otomatik olarak analiz raporu oluşturur.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {reports.map((report) => (
                        <Card
                            key={report.id}
                            className="border-none shadow-md hover:shadow-xl transition-all duration-300 bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden cursor-pointer group flex flex-col"
                            onClick={() => handleSelectReport(report)}
                        >
                            <CardHeader className="pb-4">
                                <div className="w-12 h-12 rounded-2xl bg-foreground text-background flex items-center justify-center mb-4 shadow-lg group-hover:rotate-12 transition-transform">
                                    <FileText className="w-6 h-6" />
                                </div>
                                <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors">
                                    {report.transcriptTitle}
                                </CardTitle>
                                <CardDescription className="line-clamp-2 mt-2">{report.summary}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1">
                                <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-2xl mb-4">
                                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Satış Skoru</span>
                                    <span className="text-sm font-black">%{report.salesScore}</span>
                                </div>
                            </CardContent>
                            <CardFooter className="bg-secondary/20 pt-4 flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                    {report.transcriptDate}
                                </span>
                                <div className="flex items-center gap-1 text-[10px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity uppercase">
                                    Detaylı Rapor <ArrowRight className="w-3 h-3" />
                                </div>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
