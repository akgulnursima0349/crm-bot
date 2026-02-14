"use client"

import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

const plans = [
  {
    name: "Starter",
    price: "15",
    currency: "$",
    period: "/ay",
    description: "Bireysel kullanım için temel özellikler",
    features: [
      "Günde 20 toplantı kaydı",
      "5 uygulama entegrasyonu",
      "Temel transkript ve özet",
      "30 günlük arşiv",
      "E-posta desteği",
    ],
    cta: "Hemen Başla",
    highlight: false,
  },
  {
    name: "Pro",
    price: "25",
    currency: "$",
    period: "/ay",
    description: "Profesyoneller için tam deneyim",
    features: [
      "Sınırsız toplantı kaydı",
      "Tüm uygulama entegrasyonları",
      "Gelişmiş analiz ve raporlar",
      "CRM & Jira entegrasyonu",
      "Sınırsız arşiv",
      "Öncelikli destek",
      "Özel iş akışları",
    ],
    cta: "7 Gün Ücretsiz Dene",
    highlight: true,
  },
  {
    name: "Teams",
    price: "Contact Us",
    currency: "",
    period: "",
    description: "Ekipler için özel çözümler",
    features: [
      "Pro'daki her şey",
      "Takım yönetimi",
      "Admin paneli",
      "Ortak arşiv ve analitik",
      "Öncelikli onboarding",
      "Özel fiyatlandırma",
    ],
    cta: "İletişime Geç",
    highlight: false,
    isEnterprise: true,
  },
]

export function Pricing() {
  return (
    <section id="pricing" className="py-32 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Basit Fiyatlandırma
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-4">
            İhtiyacınıza göre seçin. Her an plan değiştirin veya iptal edin.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-8 transition-all duration-300 hover:scale-105 ${
                plan.highlight
                  ? "bg-foreground text-background shadow-2xl ring-4 ring-foreground/20"
                  : "glass-card"
              }`}
            >
              <div className="mb-6">
                <h3 className={`text-xl font-semibold mb-2 ${plan.highlight ? "text-background" : "text-foreground"}`}>
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1 mb-3">
                  {plan.currency && (
                    <span className={plan.highlight ? "text-background/70" : "text-muted-foreground"}>
                      {plan.currency}
                    </span>
                  )}
                  <span className={`text-4xl font-bold ${plan.highlight ? "text-background" : "text-foreground"}`}>
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className={plan.highlight ? "text-background/70" : "text-muted-foreground"}>
                      {plan.period}
                    </span>
                  )}
                </div>
                <p className={`text-sm ${plan.highlight ? "text-background/80" : "text-muted-foreground"}`}>
                  {plan.description}
                </p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className={`w-5 h-5 flex-shrink-0 ${plan.highlight ? "text-background" : "text-green-500"}`} />
                    <span className={`text-sm ${plan.highlight ? "text-background/90" : "text-foreground"}`}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              {plan.isEnterprise ? (
                <Button
                  asChild
                  className={`w-full py-6 rounded-full font-medium ${
                    plan.highlight
                      ? "bg-background text-foreground hover:bg-background/90"
                      : "bg-foreground text-background hover:bg-foreground/90"
                  }`}
                >
                  <Link href="/enterprise">
                    {plan.cta}
                  </Link>
                </Button>
              ) : (
                <Button
                  className={`w-full py-6 rounded-full font-medium ${
                    plan.highlight
                      ? "bg-background text-foreground hover:bg-background/90"
                      : "bg-foreground text-background hover:bg-foreground/90"
                  }`}
                >
                  {plan.cta}
                </Button>
              )}
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-12">
          Tüm ücretli planlarda 7 gün ücretsiz deneme. Kredi kartı gerekmez.
        </p>
      </div>
    </section>
  )
}
