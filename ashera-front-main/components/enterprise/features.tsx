"use client"

import { 
  Users, BarChart3, Headphones, Settings, 
  Zap, Shield, Clock, Globe
} from "lucide-react"

const features = [
  {
    icon: Users,
    title: "Takım Yönetimi",
    description: "Sınırsız kullanıcı, rol bazlı erişim kontrolü ve takım analitiği.",
  },
  {
    icon: BarChart3,
    title: "Gelişmiş Analitik",
    description: "Pipeline görünürlüğü, deal risk skorları ve team performance metrikleri.",
  },
  {
    icon: Shield,
    title: "SSO & SCIM",
    description: "Kurumsal kimlik yönetimi ve otomatik kullanıcı provisioning.",
  },
  {
    icon: Settings,
    title: "Özel Workflow",
    description: "Şirketinize özel iş akışları ve otomasyon kuralları.",
  },
  {
    icon: Zap,
    title: "API Erişimi",
    description: "Tam kapsamlı REST API ile özel entegrasyonlar geliştirin.",
  },
  {
    icon: Headphones,
    title: "Dedicated Support",
    description: "Özel müşteri başarı yöneticisi ve öncelikli destek.",
  },
  {
    icon: Clock,
    title: "SLA Garantisi",
    description: "99.9% uptime garantisi ve hızlı response time.",
  },
  {
    icon: Globe,
    title: "Çoklu Dil",
    description: "Türkçe, İngilizce ve 10+ dilde tam destek.",
  },
]

export function EnterpriseFeatures() {
  return (
    <section id="features" className="py-32 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-balance">
            Kurumsal Özellikler
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Büyük ekipler için tasarlanmış, ölçeklenebilir ve güvenli çözümler.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => (
            <div key={feature.title} className="glass-card rounded-2xl p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mx-auto mb-4">
                <feature.icon className="w-6 h-6 text-foreground" />
              </div>
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
