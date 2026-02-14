"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { reportsApi, jiraApi } from "@/lib/api"
import {
    ListChecks,
    Calendar,
    UserCircle,
    FolderKanban,
    ExternalLink,
    Loader2,
    CheckCircle2,
    AlertCircle,
    FileText,
} from "lucide-react"

interface ReportItem {
    id: string
    transcriptId: string
    summary: string
    salesScore: number
    sentiment: string
    nextSteps: string[]
    title?: string
    company?: string
    date?: string
}

interface SelectedTask {
    reportId: string
    step: string
    meetingTitle: string
}

export function JiraView() {
    const [reports, setReports] = useState<ReportItem[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedTasks, setSelectedTasks] = useState<SelectedTask[]>([])
    const [exportDialogOpen, setExportDialogOpen] = useState(false)
    const [exporting, setExporting] = useState(false)
    const [exportResult, setExportResult] = useState<{ success: boolean; message: string } | null>(null)

    // Export form state
    const [assignee, setAssignee] = useState("")
    const [dueDate, setDueDate] = useState("")

    useEffect(() => {
        fetchReports()
    }, [])

    const fetchReports = async () => {
        try {
            const res = await reportsApi.list()
            setReports(res.data)
        } catch {
            // empty
        } finally {
            setLoading(false)
        }
    }

    const toggleTask = (reportId: string, step: string, meetingTitle: string) => {
        setSelectedTasks(prev => {
            const exists = prev.find(t => t.reportId === reportId && t.step === step)
            if (exists) {
                return prev.filter(t => !(t.reportId === reportId && t.step === step))
            }
            return [...prev, { reportId, step, meetingTitle }]
        })
    }

    const isTaskSelected = (reportId: string, step: string) => {
        return selectedTasks.some(t => t.reportId === reportId && t.step === step)
    }

    const selectAllFromReport = (report: ReportItem) => {
        const title = report.title || "Toplantı"
        const allSelected = report.nextSteps.every(s => isTaskSelected(report.id, s))

        if (allSelected) {
            setSelectedTasks(prev => prev.filter(t => t.reportId !== report.id))
        } else {
            const newTasks = report.nextSteps
                .filter(s => !isTaskSelected(report.id, s))
                .map(s => ({ reportId: report.id, step: s, meetingTitle: title }))
            setSelectedTasks(prev => [...prev, ...newTasks])
        }
    }

    const handleExport = async () => {
        if (selectedTasks.length === 0) return
        setExporting(true)
        setExportResult(null)

        try {
            const tasks = selectedTasks.map(t => ({
                summary: `[Ashera] ${t.step}`,
                description: `Toplantı: ${t.meetingTitle}\nOtomatik oluşturuldu - Ashera AI Meeting Analysis`,
                ...(assignee ? { assignee } : {}),
                ...(dueDate ? { dueDate } : {}),
            }))

            const res = await jiraApi.createTasks(tasks)
            const data = res.data

            if (data.success) {
                setExportResult({ success: true, message: `${selectedTasks.length} görev Jira'ya aktarıldı.` })
                setSelectedTasks([])
                setTimeout(() => {
                    setExportDialogOpen(false)
                    setExportResult(null)
                }, 2000)
            } else {
                setExportResult({ success: false, message: data.message || "Aktarım başarısız oldu." })
            }
        } catch {
            setExportResult({ success: false, message: "Jira bağlantı hatası. API anahtarınızı kontrol edin." })
        } finally {
            setExporting(false)
        }
    }

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return "Tarih yok"
        const d = new Date(dateStr)
        return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })
    }

    // Filter reports that actually have nextSteps
    const reportsWithActions = reports.filter(r => r.nextSteps && r.nextSteps.length > 0)

    if (loading) {
        return (
            <div className="max-w-5xl mx-auto flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
        )
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-up">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Jira Aksiyonları</h1>
                    <p className="text-muted-foreground">Toplantı raporlarından çıkan aksiyon kalemleri. Seçip Jira'ya aktarın.</p>
                </div>
                {selectedTasks.length > 0 && (
                    <Button
                        onClick={() => setExportDialogOpen(true)}
                        className="rounded-2xl gap-2 font-bold"
                    >
                        <ExternalLink className="w-4 h-4" />
                        Jira'ya Aktar ({selectedTasks.length})
                    </Button>
                )}
            </div>

            {/* Empty State */}
            {reportsWithActions.length === 0 && (
                <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden p-12 text-center">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-3xl bg-secondary flex items-center justify-center">
                            <ListChecks className="w-8 h-8 text-muted-foreground opacity-20" />
                        </div>
                        <h2 className="text-xl font-bold">Henüz aksiyon kalemi yok</h2>
                        <p className="text-sm text-muted-foreground max-w-md">
                            Toplantı raporları oluşturulduğunda, belirlenen aksiyon kalemleri burada listelenecek ve Jira'ya aktarılabilecek.
                        </p>
                    </div>
                </Card>
            )}

            {/* Meeting Action Cards */}
            {reportsWithActions.map((report) => {
                const allSelected = report.nextSteps.every(s => isTaskSelected(report.id, s))
                const someSelected = report.nextSteps.some(s => isTaskSelected(report.id, s))

                return (
                    <Card
                        key={report.id}
                        className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden"
                    >
                        {/* Meeting Header */}
                        <div className="p-6 border-b border-border/30">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                                        <FileText className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold">{report.title || "Toplantı Raporu"}</h3>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className="text-xs text-muted-foreground">{formatDate(report.date)}</span>
                                            {report.company && (
                                                <>
                                                    <span className="text-xs text-muted-foreground">•</span>
                                                    <span className="text-xs text-muted-foreground">{report.company}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Badge variant="outline" className="rounded-xl text-[10px] font-bold">
                                        {report.nextSteps.length} aksiyon
                                    </Badge>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-xs font-bold rounded-xl"
                                        onClick={() => selectAllFromReport(report)}
                                    >
                                        {allSelected ? "Tümünü Kaldır" : "Tümünü Seç"}
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Action Items */}
                        <div className="p-4 space-y-1">
                            {report.nextSteps.map((step, idx) => {
                                const selected = isTaskSelected(report.id, step)
                                return (
                                    <div
                                        key={idx}
                                        className={`flex items-start gap-3 p-3 rounded-2xl transition-colors cursor-pointer ${selected ? "bg-blue-50/70" : "hover:bg-secondary/30"}`}
                                        onClick={() => toggleTask(report.id, step, report.title || "Toplantı")}
                                    >
                                        <Checkbox
                                            checked={selected}
                                            className="mt-0.5"
                                            onCheckedChange={() => toggleTask(report.id, step, report.title || "Toplantı")}
                                        />
                                        <p className={`text-sm font-medium leading-relaxed ${selected ? "text-blue-800" : ""}`}>
                                            {step}
                                        </p>
                                    </div>
                                )
                            })}
                        </div>
                    </Card>
                )
            })}

            {/* Selected Tasks Floating Bar */}
            {selectedTasks.length > 0 && (
                <div className="fixed bottom-6 right-6 z-50 animate-slide-in-right">
                    <Card className="p-4 border-none shadow-2xl bg-foreground text-background rounded-2xl flex items-center gap-4">
                        <div>
                            <p className="text-xs font-bold">{selectedTasks.length} aksiyon seçildi</p>
                            <p className="text-[10px] opacity-70">Jira'ya aktarmak için tıklayın</p>
                        </div>
                        <Button
                            size="sm"
                            variant="secondary"
                            className="rounded-xl font-bold gap-2"
                            onClick={() => setExportDialogOpen(true)}
                        >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Aktar
                        </Button>
                    </Card>
                </div>
            )}

            {/* Export Dialog */}
            <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
                <DialogContent className="sm:max-w-lg rounded-3xl">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold">Jira'ya Aktar</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-5 py-4">
                        {/* Selected tasks summary */}
                        <div className="bg-secondary/30 rounded-2xl p-4">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">
                                Seçilen Aksiyonlar ({selectedTasks.length})
                            </p>
                            <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar">
                                {selectedTasks.map((task, idx) => (
                                    <div key={idx} className="flex items-start gap-2">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 flex-shrink-0 mt-0.5" />
                                        <p className="text-xs font-medium leading-relaxed">{task.step}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Form fields */}
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                    Atanacak Kişi
                                </label>
                                <div className="relative mt-1.5">
                                    <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        type="text"
                                        placeholder="İsim veya Email"
                                        value={assignee}
                                        onChange={(e) => setAssignee(e.target.value)}
                                        className="pl-10 rounded-xl"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                    Teslim Tarihi
                                </label>
                                <div className="relative mt-1.5">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        type="date"
                                        value={dueDate}
                                        onChange={(e) => setDueDate(e.target.value)}
                                        className="pl-10 rounded-xl"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Result message */}
                        {exportResult && (
                            <div className={`flex items-center gap-2 p-3 rounded-xl ${exportResult.success ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                                {exportResult.success ? (
                                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                                ) : (
                                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                )}
                                <p className="text-xs font-medium">{exportResult.message}</p>
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            className="rounded-xl font-bold"
                            onClick={() => setExportDialogOpen(false)}
                        >
                            İptal
                        </Button>
                        <Button
                            className="rounded-xl font-bold gap-2"
                            onClick={handleExport}
                            disabled={exporting || selectedTasks.length === 0}
                        >
                            {exporting ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Aktarılıyor...
                                </>
                            ) : (
                                <>
                                    <ExternalLink className="w-4 h-4" />
                                    {selectedTasks.length} Görevi Aktar
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
