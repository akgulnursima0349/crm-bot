"use client"

import { useTools, ToolId } from "@/lib/tool-context"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ChevronLeft, Settings, User, LogOut, ChevronRight } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import React from "react"
import { AsheraBot } from "@/components/dashboard/ashera-bot"

function Sidebar() {
    const { tools, activeTab, setActiveTab, user, logout } = useTools()
    const router = useRouter()

    const coreTools = tools.filter(t => t.category === "core" && t.enabled)
    const integrationTools = tools.filter(t => t.category === "integration" && t.enabled)

    const handleLogout = () => {
        logout()
        router.push("/demo")
    }

    // Get user initials
    const userInitials = user?.name
        ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
        : "DU"

    const renderToolItem = (tool: any) => (
        <div
            key={tool.id}
            onClick={() => setActiveTab(tool.id as ToolId)}
            className={`group flex items-center justify-between p-2 rounded-2xl transition-all duration-300 cursor-pointer ${activeTab === tool.id ? "bg-foreground/5 shadow-sm" : "hover:bg-secondary/50"
                }`}
        >
            <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-500 ${activeTab === tool.id
                    ? "bg-foreground text-background shadow-lg"
                    : "bg-secondary text-muted-foreground group-hover:bg-white transition-colors"
                    }`}>
                    <tool.icon className="w-4 h-4" />
                </div>
                <div>
                    <p className="text-xs font-bold">{tool.name}</p>
                </div>
            </div>
            <ChevronRight className={`w-3 h-3 text-muted-foreground transition-transform ${activeTab === tool.id ? "translate-x-1" : ""}`} />
        </div>
    )

    return (
        <aside className="w-72 h-screen bg-white/50 backdrop-blur-xl border-r border-border flex flex-col fixed left-0 top-0 z-20">
            <div className="p-6 border-b border-border flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-foreground rounded-lg flex items-center justify-center">
                        <span className="text-background font-bold text-lg leading-none">A</span>
                    </div>
                    <span className="text-lg font-bold tracking-tight">ASHERA</span>
                </Link>
                <Button variant="ghost" size="icon" className="rounded-full w-8 h-8">
                    <ChevronLeft className="w-4 h-4" />
                </Button>
            </div>

            <ScrollArea className="flex-1 px-4 py-6">
                <div className="space-y-8">
                    <div>
                        <h3 className="px-3 mb-4 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] opacity-50">
                            Core Workspace
                        </h3>
                        <div className="space-y-1">
                            {coreTools.map(renderToolItem)}
                        </div>
                    </div>

                    {integrationTools.length > 0 && (
                        <div>
                            <h3 className="px-3 mb-4 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] opacity-50">
                                Integrations
                            </h3>
                            <div className="space-y-1">
                                {integrationTools.map(renderToolItem)}
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>

            <div className="p-4 border-t border-border mt-auto">
                <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-2xl border border-border/30">
                    <div className="w-9 h-9 rounded-full bg-foreground text-background flex items-center justify-center font-bold text-xs">
                        {userInitials}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold truncate">{user?.name || "Demo User"}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{user?.email || "demo@ashera.ai"}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="rounded-xl w-8 h-8" onClick={handleLogout}>
                        <LogOut className="w-3.5 h-3.5" />
                    </Button>
                </div>
            </div>
        </aside>
    )
}

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
    const { activeTab, setActiveTab, tools, meetingStatus } = useTools()
    const activeTool = tools.find(t => t.id === activeTab)

    return (
        <div className="flex min-h-screen bg-[#F8F9FA]">
            <Sidebar />
            <main className="flex-1 ml-72 min-h-screen relative">
                <header className="h-16 border-b border-border bg-white/50 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-10">
                    <div className="flex items-center gap-4">
                        <h2 className="text-[10px] font-black tracking-[0.2em] uppercase text-muted-foreground opacity-70">Workspace</h2>
                        <div className="h-3 w-[1px] bg-border" />
                        <span className="text-xs font-bold uppercase tracking-wider">{activeTool?.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="flex items-center bg-secondary/50 rounded-full px-3 py-1.5 border border-border/50">
                            <div className={`w-2 h-2 rounded-full mr-2 ${meetingStatus === "active" ? "bg-green-500 animate-pulse" : meetingStatus === "connecting" ? "bg-yellow-500 animate-pulse" : "bg-green-500 animate-pulse"}`} />
                            <span className="text-[10px] font-bold uppercase tracking-wider">
                                {meetingStatus === "active" ? "Toplantıda" : meetingStatus === "connecting" ? "Bağlanıyor" : "Bot Hazır"}
                            </span>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            className={`rounded-full w-8 h-8 ${activeTab === "settings" ? "bg-foreground text-background" : "text-muted-foreground"}`}
                            onClick={() => setActiveTab("settings")}
                        >
                            <Settings className="w-4 h-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className={`rounded-full w-8 h-8 ${activeTab === "profile" ? "bg-foreground text-background" : "text-muted-foreground"}`}
                            onClick={() => setActiveTab("profile")}
                        >
                            <User className="w-4 h-4" />
                        </Button>
                    </div>
                </header>
                <div className="p-8 pb-32">
                    {children}
                </div>
                <AsheraBot />
            </main>
        </div>
    )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return <DashboardLayoutContent>{children}</DashboardLayoutContent>
}
