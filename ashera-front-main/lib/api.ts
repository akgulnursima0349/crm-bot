import axios from "axios"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"

const api = axios.create({
    baseURL: API_URL,
    headers: { "Content-Type": "application/json" },
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    if (typeof window !== "undefined") {
        const token = localStorage.getItem("ashera_token")
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
    }
    return config
})

// Handle 401 errors
api.interceptors.response.use(
    (res) => res,
    (error) => {
        if (error.response?.status === 401 && typeof window !== "undefined") {
            localStorage.removeItem("ashera_token")
            // Don't redirect if already on auth pages
            if (!window.location.pathname.includes("/demo") && !window.location.pathname.includes("/onboarding")) {
                window.location.href = "/demo"
            }
        }
        return Promise.reject(error)
    }
)

// ─── Auth ───
export const authApi = {
    demoLogin: (email = "demo@ashera.ai", name = "Demo User") =>
        api.post("/auth/demo", { email, name }),
    getProfile: () => api.get("/auth/me"),
    logout: () => api.post("/auth/logout"),
}

// ─── Meetings ───
export const meetingsApi = {
    start: (meetUrl: string, options?: { sector?: string; purpose?: string }) =>
        api.post("/meetings/start", { meetUrl, ...options }),
    stop: (meetingId: string) =>
        api.post("/meetings/stop", { meetingId }),
    getStatus: (meetingId?: string) =>
        api.get("/meetings/status", { params: meetingId ? { meetingId } : {} }),
    list: (page = 1, limit = 20) =>
        api.get("/meetings", { params: { page, limit } }),
}

// ─── Transcripts ───
export const transcriptsApi = {
    list: (search?: string) =>
        api.get("/transcripts", { params: search ? { search } : {} }),
    getById: (id: string) =>
        api.get(`/transcripts/${id}`),
}

// ─── Reports ───
export const reportsApi = {
    list: () => api.get("/reports"),
    getById: (id: string) => api.get(`/reports/${id}`),
    getByTranscript: (transcriptId: string) => api.get(`/reports/transcript/${transcriptId}`),
}

// ─── Tools & Settings ───
export const settingsApi = {
    getTools: () => api.get("/settings/tools"),
    updateTools: (tools: { toolId: string; enabled: boolean }[]) =>
        api.post("/settings/tools", { tools }),
    setApiKey: (toolId: string, apiKey: string, metadata?: Record<string, any>) =>
        api.post("/settings/api-keys", { toolId, apiKey, ...(metadata && { metadata }) }),
    removeApiKey: (toolId: string) =>
        api.delete(`/settings/api-keys/${toolId}`),
}

// ─── Calendar ───
export const calendarApi = {
    getEvents: () => api.get("/calendar/events"),
    subscribe: (eventId: string) => api.post(`/calendar/events/${eventId}/subscribe`),
    unsubscribe: (eventId: string) => api.post(`/calendar/events/${eventId}/unsubscribe`),
    getPreBrief: (eventId: string) => api.get(`/calendar/events/${eventId}/pre-brief`),
}

// ─── CRM ───
export const crmApi = {
    getContacts: () => api.get("/crm/contacts"),
    getContact: (id: string) => api.get(`/crm/contacts/${id}`),
    getContactHistory: (id: string) => api.get(`/crm/contacts/${id}/history`),
    getPreMeetingBrief: (contactId: string) => api.get(`/crm/brief/${contactId}`),
}

// ─── Jira ───
export const jiraApi = {
    createTasks: (tasks: { summary: string; description: string; assignee?: string; dueDate?: string; projectKey?: string }[]) =>
        api.post("/jira/tasks", { tasks }),
    createFromReport: (reportId: string, nextSteps: string[], meetingTitle: string, options?: { assignee?: string; dueDate?: string; projectKey?: string }) =>
        api.post("/jira/tasks/from-report", { reportId, nextSteps, meetingTitle, ...options }),
}

// ─── Slack ───
export const slackApi = {
    getOAuthUrl: () => api.get("/slack/oauth/url"),
    getWorkspace: () => api.get("/slack/workspace"),
    disconnectWorkspace: () => api.delete("/slack/workspace"),
    sendMessage: (channel: string, text: string) =>
        api.post("/slack/messages", { channel, text }),
}

// ─── Notion ───
export const notionApi = {
    exportReport: (data: any) => api.post("/notion/pages", data),
}

// ─── Chat ───
export const chatApi = {
    send: (message: string, meetingId?: string) =>
        api.post("/chat/send", { message, meetingId }),
    getHistory: (meetingId?: string, limit = 50) =>
        api.get("/chat/history", { params: { meetingId, limit } }),
}

export default api
