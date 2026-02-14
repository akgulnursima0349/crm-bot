"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight, Building2, Users, TrendingUp } from "lucide-react"

const stats = [
  { value: "40%", label: "Daha hızlı deal kapatma", icon: TrendingUp },
  { value: "5x", label: "CRM güncelleme hızı", icon: Building2 },
  { value: "100%", label: "Handoff doğruluğu", icon: Users },
]

export function EnterpriseHero() {
  const scrollToSection = (id: string) => {
    const element = document.querySelector(id)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <section className="min-h-screen pt-32 pb-20 px-6 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-white via-gray-50/50 to-white pointer-events-none" />
      
      <div className="max-w-5xl mx-auto text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-full text-sm font-medium mb-8 animate-fade-up">
          <Building2 className="w-4 h-4" />
          <span>Kurumsal GTM Çözümü</span>
        </div>

        <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-foreground mb-8 text-balance animate-fade-up">
          GTM operasyonları,
          <br />
          <span className="text-muted-foreground">AI ile yönetilsin.</span>
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-12 leading-relaxed animate-fade-up" style={{ animationDelay: "0.1s" }}>
          Ashera canlı toplantılarınıza katılır, satış temsilcilerine gerçek zamanlı bilgi sağlar, 
          görüşme sonrası raporlar oluşturur ve tüm çıktıları CRM, Jira ve Slack&apos;e otomatik aktarır.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up" style={{ animationDelay: "0.2s" }}>
          <Button
            onClick={() => scrollToSection("#contact")}
            className="bg-foreground text-background hover:bg-foreground/90 px-8 py-6 rounded-full text-lg font-medium"
          >
            Demo Talep Et
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
          <Button
            onClick={() => scrollToSection("#demo")}
            variant="outline"
            className="border-foreground/20 hover:bg-foreground/5 px-8 py-6 rounded-full text-lg font-medium bg-transparent"
          >
            Nasıl Çalıştığını Gör
          </Button>
        </div>

        {/* Stats */}
        <div className="mt-20 grid grid-cols-3 gap-8 max-w-3xl mx-auto animate-fade-up" style={{ animationDelay: "0.3s" }}>
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <stat.icon className="w-6 h-6 mx-auto mb-3 text-muted-foreground" />
              <p className="text-4xl font-bold text-foreground mb-2">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
