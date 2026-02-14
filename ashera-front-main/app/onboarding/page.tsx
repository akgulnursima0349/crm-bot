"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useTools, ToolId } from "@/lib/tool-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Check, ArrowRight, Sparkles, ShieldCheck, Zap } from "lucide-react"
import Link from "next/link"

export default function OnboardingPage() {
    const router = useRouter()
    const { tools, bulkToggleTools, isAuthenticated } = useTools()
    const [selectedIds, setSelectedIds] = useState<ToolId[]>([])
    const [isFinalizing, setIsFinalizing] = useState(false)
    const [isCheckingExisting, setIsCheckingExisting] = useState(true)

    const optionalTools = tools.filter(t => !t.isPermanent)
    const fixedTools = tools.filter(t => t.isPermanent)

    // Check if user has already completed onboarding
    useEffect(() => {
        if (!isAuthenticated) {
            setIsCheckingExisting(false)
            return
        }

        // If any optional tool is already enabled, user has completed onboarding before
        const hasExistingSettings = optionalTools.some(t => t.enabled)
        if (hasExistingSettings) {
            // Redirect to dashboard - user has already completed onboarding
            router.push("/dashboard")
        } else {
            setIsCheckingExisting(false)
        }
    }, [isAuthenticated, optionalTools, router])

    const toggleSelection = (id: ToolId) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        )
    }

    const handleComplete = async () => {
        setIsFinalizing(true)
        bulkToggleTools(selectedIds)
        // Give time for backend sync
        await new Promise(resolve => setTimeout(resolve, 1000))
        router.push("/dashboard")
    }

    // Show loading while checking existing settings
    if (isCheckingExisting) {
        return (
            <main className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-foreground/20 border-t-foreground rounded-full animate-spin" />
            </main>
        )
    }

    return (
        <main className="min-h-screen bg-[#F8F9FA] relative overflow-hidden py-20 px-6">
            <div className="max-w-4xl mx-auto relative z-10">
                <div className="text-center mb-16 animate-fade-up">
                    <Link href="/" className="inline-block mb-8">
                        <span className="text-2xl font-bold tracking-tighter">ASHERA</span>
                    </Link>
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight text-balance">
                        Çalışma Alanınızı Özelleştirin
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        İhtiyacınıza göre araçlarınızı seçin, hesabınızı ona göre yapılandıralım.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                    {optionalTools.map((tool, idx) => (
                        <Card
                            key={tool.id}
                            onClick={() => toggleSelection(tool.id)}
                            className={`border-none shadow-xl cursor-pointer transition-all duration-500 rounded-3xl overflow-hidden animate-fade-up ${selectedIds.includes(tool.id)
                                    ? "ring-2 ring-foreground bg-white"
                                    : "bg-white/60 hover:bg-white"
                                }`}
                            style={{ animationDelay: `${idx * 0.1}s` }}
                        >
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${selectedIds.includes(tool.id) ? "bg-foreground text-background shadow-lg" : "bg-secondary text-muted-foreground"
                                            }`}>
                                            <tool.icon className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-lg">{tool.name}</h3>
                                            <p className="text-xs text-muted-foreground leading-relaxed">{tool.description}</p>
                                        </div>
                                    </div>
                                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${selectedIds.includes(tool.id) ? "bg-foreground border-foreground" : "border-border"
                                        }`}>
                                        {selectedIds.includes(tool.id) && <Check className="w-3 h-3 text-background" />}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="bg-white/40 border border-white/60 backdrop-blur-md rounded-3xl p-8 mb-12 animate-fade-up" style={{ animationDelay: "0.5s" }}>
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div>
                            <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Ücretsiz Dahil Olanlar</h4>
                            <div className="flex flex-wrap gap-4">
                                {fixedTools.map(t => (
                                    <div key={t.id} className="flex items-center gap-2 px-4 py-2 bg-white rounded-2xl shadow-sm border border-border/50">
                                        <t.icon className="w-4 h-4 text-foreground" />
                                        <span className="text-xs font-bold">{t.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="w-full md:w-auto">
                            <Button
                                onClick={handleComplete}
                                disabled={isFinalizing}
                                className="w-full md:w-64 h-14 rounded-2xl bg-foreground text-background hover:bg-foreground/90 font-bold transition-all duration-300 shadow-2xl group"
                            >
                                {isFinalizing ? (
                                    <div className="w-5 h-5 border-2 border-background/20 border-t-background rounded-full animate-spin" />
                                ) : (
                                    <>
                                        Hesabımı Oluştur
                                        <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="flex justify-center gap-8 text-muted-foreground animate-fade-up" style={{ animationDelay: "0.6s" }}>
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Güvenli Altyapı</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Anında Kurulum</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Ücretsiz Deneme</span>
                    </div>
                </div>
            </div>
        </main>
    )
}
