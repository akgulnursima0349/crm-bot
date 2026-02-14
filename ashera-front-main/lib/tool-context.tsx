"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from "react"
import { Video, FileText, Slack, Database, Briefcase, BookOpen, Calendar, Zap, MessageSquare } from "lucide-react"
import { settingsApi, meetingsApi } from "./api"
import { reconnectSocket } from "./socket"

export type ToolId = "meeting" | "transcripts" | "calendar" | "reports" | "live-brief" | "crm" | "jira" | "slack" | "notion" | "settings" | "profile"

export interface Tool {
    id: ToolId
    name: string
    icon: any
    description: string
    enabled: boolean
    isPermanent?: boolean
    category: "core" | "integration"
}

const INITIAL_TOOLS: Tool[] = [
    // Fixed Core Tools
    {
        id: "meeting",
        name: "Manual Meeting",
        icon: Video,
        description: "Manuel toplantı başlatma ve bot kontrolü",
        enabled: true,
        isPermanent: true,
        category: "core"
    },
    {
        id: "transcripts",
        name: "Transkriptler",
        icon: MessageSquare,
        description: "Tüm toplantı kayıtları ve transkriptler",
        enabled: true,
        isPermanent: true,
        category: "core"
    },
    {
        id: "calendar",
        name: "Calendar",
        icon: Calendar,
        description: "Toplantı takvimi ve ajanda yönetimi",
        enabled: true,
        isPermanent: true,
        category: "core"
    },
    // Integration Tools
    {
        id: "reports",
        name: "Reports",
        icon: FileText,
        description: "Toplantı sonrası analiz ve raporlar",
        enabled: false,
        category: "integration"
    },
    {
        id: "live-brief",
        name: "Live Brief",
        icon: Zap,
        description: "Toplantı sırasında anlık AI önerileri",
        enabled: false,
        category: "integration"
    },
    {
        id: "crm",
        name: "CRM",
        icon: Database,
        description: "Ön hazırlık ve müşteri bilgileri",
        enabled: false,
        category: "integration"
    },
    {
        id: "jira",
        name: "Jira",
        icon: Briefcase,
        description: "Görev oluşturma ve takip",
        enabled: false,
        category: "integration"
    },
    {
        id: "slack",
        name: "Slack",
        icon: Slack,
        description: "Kanal bildirimleri ve özetler",
        enabled: false,
        category: "integration"
    },
    {
        id: "notion",
        name: "Notion",
        icon: BookOpen,
        description: "Rapor aktarımı ve dokümantasyon",
        enabled: false,
        category: "integration"
    },
]

export type MeetingStatus = "idle" | "connecting" | "active"

interface ToolContextType {
    tools: Tool[]
    toggleTool: (id: ToolId) => void
    bulkToggleTools: (ids: ToolId[]) => void
    enabledTools: Tool[]
    activeTab: ToolId
    setActiveTab: (id: ToolId) => void
    meetingStatus: MeetingStatus
    setMeetingStatus: (status: MeetingStatus) => void
    apiKeys: Record<string, string>
    setApiKey: (toolId: string, key: string) => void
    isAuthenticated: boolean
    currentMeetingId: string | null
    setCurrentMeetingId: (id: string | null) => void
    user: { id: string; email: string; name: string; avatar?: string; googleId?: string; createdAt?: string } | null
    login: () => Promise<void>
    logout: () => void
}

const ToolContext = createContext<ToolContextType | undefined>(undefined)

export function ToolProvider({ children }: { children: React.ReactNode }) {
    const [tools, setTools] = useState<Tool[]>(INITIAL_TOOLS)
    const [activeTab, setActiveTab] = useState<ToolId>("meeting")
    const [meetingStatus, setMeetingStatus] = useState<MeetingStatus>("idle")
    const [apiKeys, setApiKeys] = useState<Record<string, string>>({})
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [user, setUser] = useState<{ id: string; email: string; name: string; avatar?: string; googleId?: string; createdAt?: string } | null>(null)
    const [currentMeetingId, setCurrentMeetingId] = useState<string | null>(null)

    // Check auth on mount
    useEffect(() => {
        // Check for token in URL (from Google Login redirect)
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search)
            const tokenFromUrl = params.get("token")

            if (tokenFromUrl) {
                localStorage.setItem("ashera_token", tokenFromUrl)
                // Remove token from URL for cleaner look
                window.history.replaceState({}, document.title, window.location.pathname)
            }
        }

        const token = localStorage.getItem("ashera_token")
        if (token) {
            setIsAuthenticated(true)
            // Load user profile
            import("./api").then(({ authApi }) => {
                authApi.getProfile()
                    .then(res => setUser(res.data))
                    .catch(() => {
                        localStorage.removeItem("ashera_token")
                        setIsAuthenticated(false)
                    })
            })
        }
    }, [])

    // Check for active meeting when authenticated
    useEffect(() => {
        if (!isAuthenticated) return

        meetingsApi.getStatus()
            .then(res => {
                const data = res.data
                if (data?.id && (data.status === "ACTIVE" || data.status === "CONNECTING")) {
                    setCurrentMeetingId(data.id)
                    setMeetingStatus(data.status === "ACTIVE" ? "active" : "connecting")
                }
            })
            .catch(() => { })

        // Reconnect socket with token on auth
        reconnectSocket()
    }, [isAuthenticated])

    // Listen to WebSocket for meeting status updates (including calendar-started meetings)
    useEffect(() => {
        if (!isAuthenticated) return

        const socket = import("./socket").then(({ getSocket }) => {
            const socket = getSocket()

            socket.on("meeting-status", (data: { meetingId: string; status: string }) => {
                console.log("[Context] Meeting status update from WebSocket:", data)

                if (data.status === "active") {
                    setMeetingStatus("active")
                    setCurrentMeetingId(data.meetingId)
                } else if (data.status === "connecting") {
                    setMeetingStatus("connecting")
                    setCurrentMeetingId(data.meetingId)
                } else if (data.status === "ended" || data.status === "failed") {
                    setMeetingStatus("idle")
                    setCurrentMeetingId(null)
                }
            })

            return () => {
                socket.off("meeting-status")
            }
        })

        return () => {
            socket.then(cleanup => cleanup && cleanup())
        }
    }, [isAuthenticated])

    // Load tool settings from backend when authenticated
    useEffect(() => {
        if (!isAuthenticated) return

        settingsApi.getTools()
            .then(res => {
                const backendSettings = res.data as Array<{
                    toolId: string
                    enabled: boolean
                    hasApiKey: boolean
                }>

                setTools(prev => prev.map(tool => {
                    const setting = backendSettings.find(s => s.toolId === tool.id)
                    if (setting) {
                        return { ...tool, enabled: tool.isPermanent ? true : setting.enabled }
                    }
                    return tool
                }))

                // Mark which tools have API keys
                const keysMap: Record<string, string> = {}
                backendSettings.forEach(s => {
                    if (s.hasApiKey) {
                        keysMap[s.toolId] = "configured"
                    }
                })
                setApiKeys(keysMap)
            })
            .catch(() => {
                // Backend not reachable - use defaults
            })
    }, [isAuthenticated])

    const login = useCallback(async () => {
        try {
            const { authApi } = await import("./api")
            const res = await authApi.demoLogin()
            const { accessToken, user: userData } = res.data
            localStorage.setItem("ashera_token", accessToken)
            setIsAuthenticated(true)
            setUser(userData)
            // Reconnect WebSocket with fresh JWT token
            reconnectSocket()
        } catch (error) {
            console.error("Login failed:", error)
            throw error
        }
    }, [])

    const logout = useCallback(() => {
        localStorage.removeItem("ashera_token")
        setIsAuthenticated(false)
        setUser(null)
    }, [])

    const toggleTool = (id: ToolId) => {
        if (id === "settings") return
        setTools(prev => {
            const tool = prev.find(t => t.id === id)
            if (tool?.isPermanent) return prev

            const newTools = prev.map(t =>
                t.id === id ? { ...t, enabled: !t.enabled } : t
            )

            // If disabling the current active tab, switch back to meeting
            if (id === activeTab && tool?.enabled) {
                setActiveTab("meeting")
            }

            // Sync to backend
            if (isAuthenticated) {
                const updated = newTools.filter(t => !t.isPermanent).map(t => ({
                    toolId: t.id,
                    enabled: t.enabled
                }))
                settingsApi.updateTools(updated).catch(() => { })
            }

            return newTools
        })
    }

    const bulkToggleTools = (ids: ToolId[]) => {
        setTools(prev => {
            const newTools = prev.map(t => ({
                ...t,
                enabled: t.isPermanent || ids.includes(t.id as any)
            }))

            // Sync to backend
            if (isAuthenticated) {
                const updated = newTools.filter(t => !t.isPermanent).map(t => ({
                    toolId: t.id,
                    enabled: t.enabled
                }))
                settingsApi.updateTools(updated).catch(() => { })
            }

            return newTools
        })
    }

    const setApiKey = (toolId: string, key: string) => {
        setApiKeys(prev => ({ ...prev, [toolId]: key }))

        // Send to backend for encrypted storage
        if (isAuthenticated && key) {
            settingsApi.setApiKey(toolId, key).catch(() => { })
        }
    }

    const enabledTools = tools.filter(t => t.enabled)

    return (
        <ToolContext.Provider value={{
            tools,
            toggleTool,
            bulkToggleTools,
            enabledTools,
            activeTab,
            setActiveTab,
            meetingStatus,
            setMeetingStatus,
            apiKeys,
            setApiKey,
            isAuthenticated,
            currentMeetingId,
            setCurrentMeetingId,
            user,
            login,
            logout
        }}>
            {children}
        </ToolContext.Provider>
    )
}

export function useTools() {
    const context = useContext(ToolContext)
    if (!context) {
        throw new Error("useTools must be used within a ToolProvider")
    }
    return context
}
