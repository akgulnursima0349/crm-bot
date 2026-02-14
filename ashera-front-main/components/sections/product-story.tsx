"use client"

import { useEffect, useRef, useState } from "react"
import { 
  Video, FileText, Database, ArrowRight,
  Mic, Brain, BarChart3, CheckSquare,
  Clock, Sparkles
} from "lucide-react"

const workflowPhases = [
  {
    id: "meeting",
    title: "Toplantı Sırasında",
    description: "Ashera toplantınıza sessiz katılır, konuşmaları kaydeder ve gerçek zamanlı transkript oluşturur.",
    icon: Video,
    features: [
      { icon: Mic, text: "Otomatik ses kaydı" },
      { icon: FileText, text: "Canlı transkript" },
      { icon: Brain, text: "Konuşmacı tanıma" },
    ]
  },
  {
    id: "analysis",
    title: "Toplantı Sonrası",
    description: "AI, toplantıyı analiz eder: özet çıkarır, kararları belirler, action item'ları listeler.",
    icon: FileText,
    features: [
      { icon: Sparkles, text: "Akıllı özet" },
      { icon: BarChart3, text: "Duygu analizi" },
      { icon: CheckSquare, text: "Action item'lar" },
    ]
  },
  {
    id: "sync",
    title: "Sistemlere Aktarım",
    description: "Çıktılar otomatik olarak CRM, Jira, Notion ve diğer araçlarınıza aktarılır.",
    icon: Database,
    features: [
      { icon: Database, text: "CRM güncelleme" },
      { icon: CheckSquare, text: "Task oluşturma" },
      { icon: FileText, text: "Doküman arşivi" },
    ]
  },
]

const useCases = [
  {
    query: "Son müşteri toplantısındaki endişeleri listele",
    response: "3 ana endişe tespit edildi: Fiyatlandırma, Entegrasyon süreci, Destek yanıt süresi",
    tags: ["Müşteri Analizi", "Sentiment"],
  },
  {
    query: "Bu ayki tüm toplantılardan action item'ları çıkar",
    response: "47 action item bulundu: 12 tamamlandı, 28 devam ediyor, 7 gecikmiş",
    tags: ["Görev Yönetimi", "Takip"],
  },
  {
    query: "Geçen haftaki satış görüşmelerinin başarı oranı",
    response: "8 görüşmeden 5'i olumlu (%62.5). Ana faktör: Ürün demo kalitesi",
    tags: ["Performans", "Analiz"],
  },
  {
    query: "Teknik toplantılardaki kararları Jira'ya aktar",
    response: "12 karar Jira'ya aktarıldı: 5 epic, 7 story oluşturuldu",
    tags: ["Jira", "Otomasyon"],
  },
]

export function ProductStory() {
  const [activePhase, setActivePhase] = useState(0)
  const [visibleCases, setVisibleCases] = useState<number[]>([])
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          useCases.forEach((_, index) => {
            setTimeout(() => {
              setVisibleCases((prev) => [...prev, index])
            }, index * 200)
          })
        }
      },
      { threshold: 0.2 }
    )

    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setActivePhase((prev) => (prev + 1) % workflowPhases.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section id="product" className="py-32 px-6" ref={sectionRef}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-balance">
            Toplantıdan Aksiyona
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Her toplantı değerli veri kaynağıdır. Ashera bu veriyi işler, analiz eder ve 
            iş akışlarınıza otomatik olarak entegre eder.
          </p>
        </div>

        {/* Workflow Phases */}
        <div className="grid md:grid-cols-3 gap-8 mb-32">
          {workflowPhases.map((phase, index) => (
            <div 
              key={phase.id}
              className={`relative p-8 rounded-2xl transition-all duration-500 cursor-pointer ${
                activePhase === index 
                  ? "glass-card scale-105" 
                  : "bg-secondary/30 hover:bg-secondary/50"
              }`}
              onClick={() => setActivePhase(index)}
            >
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 transition-all duration-500 ${
                activePhase === index 
                  ? "bg-foreground text-background" 
                  : "bg-secondary text-muted-foreground"
              }`}>
                <phase.icon className="w-7 h-7" />
              </div>
              <div className="absolute top-8 right-8 text-6xl font-bold text-secondary">
                {index + 1}
              </div>
              <h3 className="text-xl font-semibold mb-3">{phase.title}</h3>
              <p className="text-muted-foreground leading-relaxed mb-6">{phase.description}</p>
              
              {/* Features */}
              <div className="space-y-3">
                {phase.features.map((feature) => (
                  <div key={feature.text} className="flex items-center gap-3">
                    <feature.icon className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{feature.text}</span>
                  </div>
                ))}
              </div>
              
              {index < workflowPhases.length - 1 && (
                <ArrowRight className="hidden md:block absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 text-muted-foreground/30" />
              )}
            </div>
          ))}
        </div>

        {/* Use Cases */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h3 className="text-3xl md:text-4xl font-bold mb-4">Toplantı Verilerinizi Sorgulayın</h3>
            <p className="text-muted-foreground">Tüm toplantı arşiviniz AI ile aranabilir ve sorgulanabilir</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {useCases.map((useCase, index) => (
              <div
                key={useCase.query}
                className={`glass-card rounded-2xl p-6 transition-all duration-500 ${
                  visibleCases.includes(index)
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-8"
                }`}
              >
                {/* Query */}
                <div className="mb-4">
                  <p className="text-sm text-muted-foreground mb-2">Sorgu:</p>
                  <p className="font-medium">{useCase.query}</p>
                </div>

                {/* Response */}
                <div className="bg-secondary/50 rounded-xl p-4 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-foreground" />
                    <span className="text-sm text-muted-foreground">Ashera:</span>
                  </div>
                  <p className="text-sm">{useCase.response}</p>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {useCase.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1 bg-foreground/5 rounded-full text-xs font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="glass-card rounded-3xl p-8 md:p-12 text-center">
          <Clock className="w-12 h-12 mx-auto mb-6 text-foreground" />
          <h3 className="text-3xl md:text-4xl font-bold mb-4">
            Her Toplantıdan <span className="text-green-500">2x Daha Fazla</span> Değer
          </h3>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
            Toplantı notları kayboluyor, action item'lar unutuluyor, kararlar takip edilmiyor. 
            Ashera ile her toplantı otomatik olarak aksiyona dönüşür.
          </p>
          <div className="flex flex-wrap justify-center gap-8">
            <div className="text-center">
              <p className="text-4xl font-bold text-foreground">95%</p>
              <p className="text-sm text-muted-foreground">Transkript doğruluğu</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-foreground">3dk</p>
              <p className="text-sm text-muted-foreground">Ortalama analiz süresi</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-foreground">100%</p>
              <p className="text-sm text-muted-foreground">Action item takip oranı</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
