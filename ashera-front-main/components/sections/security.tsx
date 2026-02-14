"use client"

import { Shield, Lock, Eye, Server, CheckCircle, FileCheck } from "lucide-react"

const securityFeatures = [
  {
    icon: Lock,
    title: "Uçtan Uca Şifreleme",
    description: "Tüm verileriniz 256-bit AES şifreleme ile korunur. Aktarım sırasında ve depolamada tam güvenlik.",
  },
  {
    icon: Eye,
    title: "Gizlilik Öncelikli",
    description: "Verileriniz asla üçüncü taraflarla paylaşılmaz. AI modellerimizi eğitmek için kullanılmaz.",
  },
  {
    icon: Server,
    title: "Avrupa Veri Merkezleri",
    description: "Verileriniz GDPR uyumlu Avrupa veri merkezlerinde güvenle saklanır.",
  },
  {
    icon: FileCheck,
    title: "SOC 2 Type II Sertifikalı",
    description: "Bağımsız denetimlerle doğrulanmış güvenlik standartları ve uyumluluk.",
  },
]

const certifications = [
  "GDPR Uyumlu",
  "SOC 2 Type II",
  "ISO 27001",
  "CCPA Uyumlu",
]

export function Security() {
  return (
    <section id="security" className="py-32 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 rounded-full text-sm font-medium text-green-700 mb-6">
            <Shield className="w-4 h-4" />
            <span>Kurumsal Düzey Güvenlik</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 text-balance">
            Verileriniz Güvende
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Güvenliğiniz bizim için en önemli öncelik. En yüksek endüstri standartlarına uygun koruma sağlıyoruz.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {securityFeatures.map((feature) => (
            <div key={feature.title} className="glass-card rounded-2xl p-6 flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                <feature.icon className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Certifications */}
        <div className="bg-secondary/50 rounded-2xl p-8 text-center">
          <p className="text-sm text-muted-foreground mb-6">Sertifikalar ve Uyumluluk</p>
          <div className="flex flex-wrap justify-center gap-4">
            {certifications.map((cert) => (
              <div key={cert} className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium">{cert}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
