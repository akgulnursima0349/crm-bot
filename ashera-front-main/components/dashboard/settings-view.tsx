"use client"

import { useState } from "react"
import { useTools } from "@/lib/tool-context"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Key, Info, CheckCircle2, HelpCircle, ArrowRight } from "lucide-react"
import { settingsApi } from "@/lib/api"

export function SettingsView() {
    const { tools, apiKeys, setApiKey } = useTools()
    const [jiraConfig, setJiraConfig] = useState({
        domain: "",
        projectKey: ""
    })

    // Only show settings for enabled integration/optional tools
    // Calendar uses Google OAuth (no separate API key needed)
    // Reports and Live Brief are handled by backend AI (no API key needed)
    // Slack uses OAuth (handled in Slack tab)
    const configurableTools = tools.filter(t =>
        !t.isPermanent &&
        t.enabled &&
        t.id !== "calendar" &&
        t.id !== "reports" &&
        t.id !== "live-brief" &&
        t.id !== "slack"
    )

    const guides: Record<string, string[]> = {
        crm: [
            "Salesforce veya HubSpot admin panelini açın.",
            "Connected Apps (veya Private Apps) bölümüne gidin.",
            "Personal Access Token veya Client Secret kopyalayın.",
            "Token'ı buraya yapıştırın."
        ],
        jira: [
            "Atlassian hesap ayarlarınıza gidin (https://id.atlassian.com).",
            "Security -> API Tokens yolunu izleyin.",
            "Yeni bir token oluşturun ve kopyalayın.",
            "Jira domain ve proje anahtarınızı girin."
        ],
        notion: [
            "Notion My Integrations sayfasına gidin.",
            "Yeni bir entegrasyon oluşturun.",
            "Internal Integration Token'ı kopyalayın.",
            "Token'ı buraya yapıştırın."
        ]
    }

    const handleJiraSave = async () => {
        if (!apiKeys.jira || !jiraConfig.domain || !jiraConfig.projectKey) {
            return
        }

        try {
            await settingsApi.setApiKey("jira", apiKeys.jira, {
                domain: jiraConfig.domain,
                projectKey: jiraConfig.projectKey
            })
        } catch (error) {
            console.error("Failed to save Jira config:", error)
        }
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-up">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight">Ayarlar</h1>
                <p className="text-muted-foreground">Entegrasyonlarınızı yönetin ve API anahtarlarınızı yapılandırın.</p>
            </div>

            <div className="space-y-6">
                {configurableTools.length === 0 ? (
                    <Card className="border-dashed border-2 bg-secondary/20 rounded-[32px] p-12 text-center">
                        <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
                            <Info className="w-8 h-8 text-muted-foreground opacity-50" />
                        </div>
                        <h3 className="text-lg font-bold">Yapılandırılacak araç bulunamadı</h3>
                        <p className="text-sm text-muted-foreground mt-2">
                            Onboarding sırasında hiçbir opsiyonel araç seçmediniz.
                            Gelişmiş özellikleri kullanmak için uygulama ayarlarınızı güncelleyin.
                        </p>
                    </Card>
                ) : (
                    configurableTools.map(tool => (
                        <Card key={tool.id} className="border-none shadow-xl bg-white/70 backdrop-blur-md rounded-[32px] overflow-hidden">
                            <div className="flex flex-col md:flex-row">
                                {/* Left: Input Section */}
                                <div className="flex-1 p-8 border-b md:border-b-0 md:border-r border-border/50">
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="w-12 h-12 rounded-2xl bg-foreground text-background flex items-center justify-center">
                                            <tool.icon className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-lg">{tool.name}</h3>
                                            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">{tool.id} Entegrasyonu</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                                <Key className="w-3 h-3" /> API Anahtarı / Token
                                            </label>
                                            <div className="relative">
                                                <Input
                                                    type="password"
                                                    placeholder={`${tool.name} anahtarınızı girin...`}
                                                    value={apiKeys[tool.id] || ""}
                                                    onChange={(e) => setApiKey(tool.id, e.target.value)}
                                                    className="h-12 rounded-xl bg-white border-border/50 focus:ring-2 focus:ring-foreground transition-all pr-10"
                                                />
                                                {apiKeys[tool.id] && (
                                                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Jira-specific fields */}
                                        {tool.id === "jira" && (
                                            <>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                                                        Jira Domain
                                                    </label>
                                                    <Input
                                                        type="text"
                                                        placeholder="yourcompany.atlassian.net (https:// olmadan)"
                                                        value={jiraConfig.domain}
                                                        onChange={(e) => {
                                                            // Remove https:// or http:// if present
                                                            let domain = e.target.value
                                                            domain = domain.replace(/^https?:\/\//, '')
                                                            setJiraConfig(prev => ({ ...prev, domain }))
                                                        }}
                                                        className="h-12 rounded-xl bg-white border-border/50 focus:ring-2 focus:ring-foreground transition-all"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                                                        Proje Anahtarı (Project Key)
                                                    </label>
                                                    <Input
                                                        type="text"
                                                        placeholder="örnek: KAN, PROJ, TEST"
                                                        value={jiraConfig.projectKey}
                                                        onChange={(e) => setJiraConfig(prev => ({ ...prev, projectKey: e.target.value }))}
                                                        className="h-12 rounded-xl bg-white border-border/50 focus:ring-2 focus:ring-foreground transition-all"
                                                    />
                                                </div>
                                                {apiKeys.jira && jiraConfig.domain && jiraConfig.projectKey && (
                                                    <Button
                                                        onClick={handleJiraSave}
                                                        className="w-full bg-foreground text-background hover:bg-foreground/90 rounded-xl font-bold"
                                                    >
                                                        Jira Ayarlarını Kaydet
                                                    </Button>
                                                )}
                                            </>
                                        )}

                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${apiKeys[tool.id] ? "bg-green-500" : "bg-yellow-500"}`} />
                                            <span className="text-[10px] font-bold uppercase tracking-wider">
                                                {apiKeys[tool.id] ? "Yapılandırıldı" : "Anahtar Gerekli"}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Guide Section */}
                                <div className="w-full md:w-80 bg-secondary/30 p-8">
                                    <div className="flex items-center gap-2 mb-4">
                                        <HelpCircle className="w-4 h-4 text-primary" />
                                        <h4 className="text-xs font-bold uppercase tracking-widest">Nasıl Alınır?</h4>
                                    </div>
                                    <ul className="space-y-3">
                                        {guides[tool.id]?.map((step, i) => (
                                            <li key={i} className="flex gap-2">
                                                <span className="text-[10px] font-black text-primary/40 mt-0.5">{i + 1}.</span>
                                                <p className="text-[11px] leading-relaxed text-muted-foreground font-medium">{step}</p>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </Card>
                    ))
                )}
            </div>

            {configurableTools.length > 0 && (
                <div className="p-6 bg-foreground text-background rounded-3xl flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                            <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-sm font-bold">Tüm ayarlar kaydedildi</p>
                            <p className="text-[10px] opacity-60 uppercase font-bold tracking-wider">Girdiğiniz anahtarlar otomatik olarak sisteme aktarıldı.</p>
                        </div>
                    </div>
                    <Button onClick={() => window.location.reload()} className="bg-white text-black hover:bg-white/90 rounded-xl font-bold gap-2">
                        Kaydet ve Yenile <ArrowRight className="w-4 h-4" />
                    </Button>
                </div>
            )}
        </div>
    )
}
