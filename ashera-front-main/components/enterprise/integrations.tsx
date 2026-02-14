"use client"

import { useEffect, useRef, useState } from "react"
import { 
  Calendar, Video, MessageCircle, Database, CheckSquare, 
  Columns, FileSpreadsheet, ArrowRight, CheckCircle
} from "lucide-react"

const integrations = [
  { 
    name: "Google Meet", 
    icon: Video, 
    color: "bg-green-500",
    category: "Toplantı",
    description: "Canlı toplantı katılımı ve transkripsiyon"
  },
  { 
    name: "Zoom", 
    icon: Video, 
    color: "bg-blue-600",
    category: "Toplantı",
    description: "Zoom toplantılarına tam entegrasyon"
  },
  { 
    name: "Google Calendar", 
    icon: Calendar, 
    color: "bg-blue-500",
    category: "Takvim",
    description: "Otomatik toplantı tespiti ve hazırlık"
  },
  { 
    name: "HubSpot", 
    icon: Database, 
    color: "bg-orange-500",
    category: "CRM",
    description: "Deal stage, contact, activity güncellemeleri"
  },
  { 
    name: "Salesforce", 
    icon: Database, 
    color: "bg-blue-400",
    category: "CRM",
    description: "Opportunity ve account otomasyonu"
  },
  { 
    name: "Jira", 
    icon: CheckSquare, 
    color: "bg-blue-600",
    category: "Proje",
    description: "Epic, task ve sprint otomasyonu"
  },
  { 
    name: "Slack", 
    icon: MessageCircle, 
    color: "bg-purple-500",
    category: "İletişim",
    description: "Özet paylaşımı ve doğal dil sorguları"
  },
  { 
    name: "Notion", 
    icon: FileSpreadsheet, 
    color: "bg-gray-800",
    category: "Döküman",
    description: "Toplantı notları ve bilgi tabanı"
  },
]

const jiraDemo = {
  epic: "ACME-123: ACME Onboarding",
  tasks: [
    { id: "ACME-124", title: "Güvenlik dokümanlarını gönder", status: "done" },
    { id: "ACME-125", title: "CTO ile teknik inceleme ayarla", status: "in-progress" },
    { id: "ACME-126", title: "API entegrasyon planı hazırla", status: "todo" },
    { id: "ACME-127", title: "Pilot timeline oluştur", status: "todo" },
  ],
}

export function EnterpriseIntegrations() {
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.2 }
    )

    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section id="integrations" ref={sectionRef} className="py-32 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-balance">
            GTM Stack Entegrasyonu
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Mevcut araçlarınızla sorunsuz çalışır. Çıktılar otomatik olarak doğru yere akar.
          </p>
        </div>

        {/* Integration Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {integrations.map((integration, index) => (
            <div
              key={integration.name}
              className={`glass-card rounded-2xl p-6 text-center transition-all duration-500 hover:scale-105 ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              }`}
              style={{ transitionDelay: `${index * 50}ms` }}
            >
              <div className={`w-14 h-14 rounded-xl ${integration.color} flex items-center justify-center text-white mx-auto mb-4`}>
                <integration.icon className="w-7 h-7" />
              </div>
              <h3 className="font-semibold mb-1">{integration.name}</h3>
              <p className="text-xs text-muted-foreground mb-2">{integration.category}</p>
              <p className="text-xs text-muted-foreground">{integration.description}</p>
            </div>
          ))}
        </div>

        {/* Jira Deep Dive */}
        <div className="glass-card rounded-3xl p-8 md:p-12">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
                  <CheckSquare className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-xl">Jira Entegrasyonu</span>
              </div>
              <h3 className="text-3xl font-bold mb-6">
                Görüşmeden Direkt Jira&apos;ya
              </h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Her görüşmede konuşulanlardan otomatik epic, task ve acceptance criteria oluşturulur. 
                Implementation ekibi tam bağlamla başlar.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Otomatik epic oluşturma</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Task breakdown ve acceptance criteria</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Görüşme kaydı ve rapora linkler</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Sprint planning otomasyonu</span>
                </li>
              </ul>
            </div>

            {/* Jira Card Preview */}
            <div className="bg-gray-50 rounded-2xl p-6">
              <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded bg-blue-600 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">J</span>
                  </div>
                  <span className="font-mono text-sm text-muted-foreground">ACME-123</span>
                </div>
                <p className="font-semibold mb-4">{jiraDemo.epic.split(": ")[1]}</p>
                
                <div className="space-y-2">
                  {jiraDemo.tasks.map((task) => (
                    <div key={task.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                      <div className={`w-4 h-4 rounded flex items-center justify-center ${
                        task.status === "done" 
                          ? "bg-green-100" 
                          : task.status === "in-progress"
                          ? "bg-blue-100"
                          : "bg-gray-200"
                      }`}>
                        {task.status === "done" && <CheckCircle className="w-3 h-3 text-green-600" />}
                        {task.status === "in-progress" && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">{task.id}</span>
                      <span className={`text-sm flex-1 ${task.status === "done" ? "line-through text-muted-foreground" : ""}`}>
                        {task.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <ArrowRight className="w-4 h-4" />
                <span>Görüşmeden 30 saniye sonra oluşturuldu</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
