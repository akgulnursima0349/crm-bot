export interface Transcript {
    id: string
    title: string
    date: string
    duration: string
    company: string
    speakers: { name: string, content: string, timestamp: string }[]
}

export interface Report {
    id: string
    transcriptId: string
    summary: string
    salesScore: number
    riskAnalysis: string
    sentiment: "Positive" | "Neutral" | "Negative"
    nextSteps: string[]
}

export interface CalendarEvent {
    id: string
    title: string
    time: string
    date: string
    attendees: string[]
    description: string
    subscribed?: boolean
    meetUrl?: string
}

export interface CRMContact {
    id: string
    name: string
    company: string
    title: string
    dealSize: string
    history: string[]
}

export const MOCK_TRANSCRIPTS: Transcript[] = [
    {
        id: "t1",
        title: "Ashera Product Demo - Acme Corp",
        date: "2024-05-15",
        duration: "45 dk",
        company: "Acme Corp",
        speakers: [
            { name: "John Doe", content: "Merhaba, bugün Ashera'nın yeni özelliklerini inceleyeceğiz.", timestamp: "00:00" },
            { name: "Sarah Smith", content: "Özellikle CRM entegrasyonu tarafını merak ediyoruz.", timestamp: "02:15" },
            { name: "John Doe", content: "Kesinlikle, Salesforce ve HubSpot ile tam uyumlu çalışıyor.", timestamp: "03:45" },
            { name: "Sarah Smith", content: "Peki ya fiyatlandırma? Bütçemizi biraz zorluyor olabilir.", timestamp: "15:20" },
            { name: "John Doe", content: "Kurumsal paketimizde esnek ödeme planlarımız mevcut.", timestamp: "16:40" },
        ]
    },
    {
        id: "t2",
        title: "Quarterly Review - Global Tech",
        date: "2024-05-14",
        duration: "60 dk",
        company: "Global Tech",
        speakers: [
            { name: "Mike Ross", content: "Geçen çeyrekteki satış hedeflerimize ulaştık.", timestamp: "00:30" },
            { name: "Rachel Zane", content: "Ancak operasyonel maliyetler %10 arttı.", timestamp: "05:10" },
        ]
    }
]

export const MOCK_REPORTS: Report[] = [
    {
        id: "r1",
        transcriptId: "t1",
        summary: "Müşteri yeni platformun yeteneklerinden genel olarak memnun kaldı. Özellikle otomasyon özellikleri ilgilerini çekti.",
        salesScore: 85,
        riskAnalysis: "Müşteri fiyat konusunda biraz tereddütlü. Rakiplerle karşılaştırma talep edebilirler.",
        sentiment: "Positive",
        nextSteps: [
            "Fiyat karşılaştırma tablosu gönder",
            "Teknik ekip ile demo toplantısı ayarla",
            "Salesforce API detaylarını paylaş"
        ]
    }
]

export const MOCK_CALENDAR: CalendarEvent[] = [
    {
        id: "c1",
        title: "Sales Discovery - Innovate AI",
        time: "14:00 - 15:00",
        date: "2024-05-20",
        attendees: ["Ali Yılmaz", "Veli Öz"],
        description: "İlk tanışma ve ihtiyaç analizi toplantısı."
    },
    {
        id: "c2",
        title: "Follow-up - SkyNet Solutions",
        time: "10:30 - 11:30",
        date: "2024-05-21",
        attendees: ["Ayşe Demir", "Mehmet Kaya"],
        description: "Teknik detayların üzerinden geçilmesi."
    }
]

export const MOCK_CRM: CRMContact[] = [
    {
        id: "crm1",
        name: "Sarah Smith",
        company: "Acme Corp",
        title: "VP of Sales",
        dealSize: "$50,000",
        history: [
            "2024-05-10: Tanışma toplantısı yapıldı.",
            "2024-05-12: Ürün dokümantasyonu gönderildi."
        ]
    }
]
