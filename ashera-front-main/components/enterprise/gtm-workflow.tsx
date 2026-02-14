"use client"

import { useEffect, useRef, useState } from "react"
import { 
  FileText, Zap, Database, MessageSquare, CheckSquare,
  ArrowRight, Clock, Users, AlertTriangle, TrendingUp
} from "lucide-react"

const workflowSteps = [
  {
    id: "before",
    title: "Toplantı Öncesi",
    subtitle: "Hazırlık Planı",
    icon: FileText,
    color: "bg-blue-500",
    items: [
      "Müşteri geçmişi özeti",
      "Önceki görüşme notları",
      "Deal risk analizi",
      "Sorulacak sorular",
      "Stakeholder haritası",
    ],
  },
  {
    id: "during",
    title: "Toplantı Sırası",
    subtitle: "Gerçek Zamanlı Copilot",
    icon: Zap,
    color: "bg-green-500",
    items: [
      "Objection tespiti",
      "Decision maker analizi",
      "Pain point çıkarımı",
      "Sonraki adım önerileri",
      "Canlı transkripsiyon",
    ],
  },
  {
    id: "after",
    title: "Toplantı Sonrası",
    subtitle: "Otomatik Çıktılar",
    icon: Database,
    color: "bg-purple-500",
    items: [
      "Yapılandırılmış rapor",
      "CRM güncellemesi",
      "Jira task oluşturma",
      "Slack özet paylaşımı",
      "Takip görevleri",
    ],
  },
]

const outputCards = [
  {
    title: "CRM Update",
    icon: Database,
    color: "border-orange-500",
    textColor: "text-orange-600",
    fields: [
      { label: "Stage", value: "Technical Review" },
      { label: "Next Step", value: "CTO Demo" },
      { label: "Risk", value: "Security Review" },
    ],
  },
  {
    title: "Jira Epic",
    icon: CheckSquare,
    color: "border-blue-500",
    textColor: "text-blue-600",
    fields: [
      { label: "Epic", value: "ACME Onboarding" },
      { label: "Tasks", value: "3 created" },
      { label: "Owner", value: "Implementation" },
    ],
  },
  {
    title: "Slack Summary",
    icon: MessageSquare,
    color: "border-purple-500",
    textColor: "text-purple-600",
    fields: [
      { label: "Channel", value: "#enterprise-deals" },
      { label: "Status", value: "Posted" },
      { label: "Query", value: "Enabled" },
    ],
  },
]

export function GTMWorkflow() {
  const [activeStep, setActiveStep] = useState(0)
  const [showOutputs, setShowOutputs] = useState(false)
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => {
        const next = (prev + 1) % workflowSteps.length
        if (next === workflowSteps.length - 1) {
          setTimeout(() => setShowOutputs(true), 1000)
        } else {
          setShowOutputs(false)
        }
        return next
      })
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section id="workflow" ref={sectionRef} className="py-32 px-6 bg-secondary/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-balance">
            Before. During. After.
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Ashera tüm toplantı yaşam döngüsünde çalışır — temsilcilerinizi hazırlar, 
            canlı destek verir ve sonrasında her şeyi otomatikleştirir.
          </p>
        </div>

        {/* Workflow Steps */}
        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {workflowSteps.map((step, index) => (
            <div key={step.id} className="relative">
              <div
                className={`glass-card rounded-2xl p-8 transition-all duration-500 h-full ${
                  activeStep === index ? "ring-2 ring-foreground/20 scale-105" : ""
                }`}
              >
                <div className={`w-14 h-14 rounded-xl ${step.color} flex items-center justify-center text-white mb-6`}>
                  <step.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground mb-6">{step.subtitle}</p>
                <ul className="space-y-3">
                  {step.items.map((item, i) => (
                    <li
                      key={item}
                      className={`flex items-center gap-3 text-sm transition-all duration-300 ${
                        activeStep === index ? "opacity-100" : "opacity-60"
                      }`}
                      style={{ transitionDelay: `${i * 100}ms` }}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${activeStep === index ? step.color : "bg-gray-300"}`} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              {index < workflowSteps.length - 1 && (
                <ArrowRight className="hidden md:block absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 text-muted-foreground/30" />
              )}
            </div>
          ))}
        </div>

        {/* Output Cards */}
        <div className={`transition-all duration-700 ${showOutputs ? "opacity-100" : "opacity-0"}`}>
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold mb-2">Otomatik Çıktılar</h3>
            <p className="text-muted-foreground">Her görüşme sonrası araçlarınıza senkronize edilir</p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-6">
            {outputCards.map((card, index) => (
              <div
                key={card.title}
                className={`bg-white rounded-xl shadow-xl p-6 w-64 border-t-4 ${card.color} transition-all duration-500 ${
                  showOutputs ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
                }`}
                style={{ transitionDelay: `${index * 150}ms` }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <card.icon className={`w-5 h-5 ${card.textColor}`} />
                  <span className={`font-semibold ${card.textColor}`}>{card.title}</span>
                </div>
                <div className="space-y-2">
                  {card.fields.map((field) => (
                    <div key={field.label} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{field.label}:</span>
                      <span className="font-medium">{field.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Handoff Problem */}
        <div className="mt-20 glass-card rounded-3xl p-8 md:p-12">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-3xl font-bold mb-6">GTM Handoff Sorununa Son</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Sales, CS ve Engineering arasındaki bilgi kaybını ortadan kaldırın. 
                Ashera her görüşmeden yapılandırılmış veri çıkarır ve doğru ekiplere iletir.
              </p>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <p className="font-medium">Önceden</p>
                    <p className="text-sm text-muted-foreground">Notlar kaybolur, CRM güncel değil, implementation ekibi bağlamı bilmiyor</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="font-medium">Ashera ile</p>
                    <p className="text-sm text-muted-foreground">Her bilgi yapılandırılmış, her ekip bağlamı biliyor, handoff kusursuz</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-secondary/50 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <span className="text-sm font-medium">Pipeline Sağlık Skoru</span>
                <span className="text-3xl font-bold text-green-500">94%</span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden mb-4">
                <div className="h-full bg-green-500 rounded-full" style={{ width: "94%" }} />
              </div>
              <p className="text-xs text-muted-foreground">Bu hafta 47 görüşmeden çıkarılan sinyallere göre</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
