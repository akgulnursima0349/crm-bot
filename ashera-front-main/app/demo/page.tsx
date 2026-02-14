"use client"

import { Button } from "@/components/ui/button"
import { Chrome, ShieldCheck, Zap, Globe } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useTools } from "@/lib/tool-context"

export default function DemoPage() {
    const router = useRouter()
    const { login } = useTools()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")

    const handleGoogleLogin = () => {
        setIsLoading(true)
        setError("")
        // Redirect to backend Google Auth endpoint
        // Assuming backend is running on port 3001
        window.location.href = "http://localhost:3001/api/auth/google"
    }

    return (
        <main className="min-h-screen bg-background relative overflow-hidden flex flex-col items-center justify-center p-6">
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[120px] rounded-full" />
            </div>

            <div className="max-w-md w-full relative z-10">
                <div className="text-center mb-10 animate-fade-up">
                    <Link href="/" className="inline-block mb-8">
                        <span className="text-2xl font-bold tracking-tighter">ASHERA</span>
                    </Link>
                    <h1 className="text-3xl font-bold mb-4 tracking-tight">Hemen Deneyin</h1>
                    <p className="text-muted-foreground">
                        Toplantılarınızı akıllı hale getirmek için sadece bir adım uzağınızdasınız.
                    </p>
                </div>

                <div className="glass-card rounded-3xl p-8 shadow-2xl border border-white/20 animate-fade-up" style={{ animationDelay: "0.1s" }}>
                    <div className="space-y-6">
                        <Button
                            onClick={handleGoogleLogin}
                            disabled={isLoading}
                            className="w-full bg-white text-black hover:bg-gray-100 border border-gray-200 h-14 rounded-2xl flex items-center justify-center gap-3 transition-all duration-300 shadow-sm"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Chrome className="w-5 h-5" />
                                    <span className="font-semibold text-base">Google ile Giriş Yap</span>
                                </>
                            )}
                        </Button>

                        {error && (
                            <p className="text-sm text-red-500 text-center">{error}</p>
                        )}

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-border" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-transparent px-2 text-muted-foreground">Veya</span>
                            </div>
                        </div>

                        <Button
                            variant="outline"
                            className="w-full h-14 rounded-2xl border-white/20 bg-white/5 hover:bg-white/10 text-foreground transition-all duration-300"
                        >
                            E-posta ile devam et
                        </Button>
                    </div>

                    <div className="mt-8 pt-8 border-t border-border/50">
                        <div className="grid grid-cols-3 gap-4">
                            <div className="flex flex-col items-center text-center">
                                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center mb-2">
                                    <ShieldCheck className="w-5 h-5 text-muted-foreground" />
                                </div>
                                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Güvenli</span>
                            </div>
                            <div className="flex flex-col items-center text-center">
                                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center mb-2">
                                    <Zap className="w-5 h-5 text-muted-foreground" />
                                </div>
                                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Hızlı</span>
                            </div>
                            <div className="flex flex-col items-center text-center">
                                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center mb-2">
                                    <Globe className="w-5 h-5 text-muted-foreground" />
                                </div>
                                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Global</span>
                            </div>
                        </div>
                    </div>
                </div>

                <p className="text-center mt-8 text-sm text-muted-foreground animate-fade-up" style={{ animationDelay: "0.2s" }}>
                    Devam ederek <Link href="#" className="underline underline-offset-4 hover:text-foreground">Kullanım Koşullarını</Link> kabul etmiş olursunuz.
                </p>
            </div>
        </main>
    )
}
