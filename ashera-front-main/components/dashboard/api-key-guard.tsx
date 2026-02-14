"use client"

import { useTools } from "@/lib/tool-context"
import { AlertCircle, Settings, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface ApiKeyGuardProps {
    toolId: string
    toolName: string
    children: React.ReactNode
}

export function ApiKeyGuard({ toolId, toolName, children }: ApiKeyGuardProps) {
    const { apiKeys, setActiveTab } = useTools()
    const hasKey = apiKeys[toolId] && apiKeys[toolId].length > 0

    if (hasKey) {
        return <>{children}</>
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-8 animate-fade-up">
            <Card className="max-w-md w-full border-none shadow-2xl bg-white/70 backdrop-blur-md rounded-[32px] overflow-hidden">
                <div className="h-2 bg-yellow-500" />
                <CardContent className="p-8 text-center space-y-6">
                    <div className="w-16 h-16 rounded-2xl bg-yellow-100 flex items-center justify-center mx-auto">
                        <AlertCircle className="w-8 h-8 text-yellow-600" />
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-xl font-bold">{toolName} Yapılandırması Eksik</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            Bu özelliği kullanabilmek için geçerli bir API anahtarı girmelisiniz. Lütfen Ayarlar sekmesine giderek kurulumu tamamlayın.
                        </p>
                    </div>

                    <div className="p-4 bg-yellow-50 rounded-2xl border border-yellow-100 text-left">
                        <p className="text-[10px] font-bold text-yellow-800 uppercase tracking-wider mb-2">Nasıl Yapılır?</p>
                        <ul className="text-xs text-yellow-700 space-y-1.5 list-disc list-inside">
                            <li>Ayarlar sekmesine gidin</li>
                            <li>{toolName} bölümünü bulun</li>
                            <li>API anahtarınızı yapıştırın ve kaydedin</li>
                        </ul>
                    </div>

                    <Button
                        onClick={() => setActiveTab("settings")}
                        className="w-full h-12 rounded-xl bg-foreground text-background hover:bg-foreground/90 font-bold gap-2"
                    >
                        Ayarlar'a Git <Settings className="w-4 h-4" />
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}
