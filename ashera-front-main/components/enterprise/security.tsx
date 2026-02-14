"use client"

import { Shield, Lock, Eye, Server, FileCheck, Key, Globe, CheckCircle } from "lucide-react"

const securityFeatures = [
  {
    icon: Lock,
    title: "Uçtan Uca Şifreleme",
    description: "AES-256 şifreleme ile tüm veriler aktarım sırasında ve depolamada korunur.",
  },
  {
    icon: Key,
    title: "SSO Entegrasyonu",
    description: "SAML 2.0 ve OIDC desteği ile kurumsal kimlik yönetimi sistemlerinizle entegre.",
  },
  {
    icon: Eye,
    title: "Veri İzolasyonu",
    description: "Her müşteri için ayrı veri ortamı. Verileriniz asla diğer müşterilerle karışmaz.",
  },
  {
    icon: Server,
    title: "Avrupa Veri Merkezleri",
    description: "GDPR uyumlu Avrupa veri merkezlerinde güvenle saklanır.",
  },
  {
    icon: FileCheck,
    title: "SOC 2 Type II",
    description: "Bağımsız denetimlerle doğrulanmış güvenlik kontrolleri ve süreçleri.",
  },
  {
    icon: Globe,
    title: "GDPR & KVKK Uyumu",
    description: "Avrupa ve Türkiye veri koruma mevzuatlarına tam uyumluluk.",
  },
]

const certifications = [
  "SOC 2 Type II",
  "ISO 27001",
  "GDPR Uyumlu",
  "KVKK Uyumlu",
  "CCPA Uyumlu",
  "HIPAA Ready",
]

const dataHandling = [
  {
    title: "Toplantı Kayıtları",
    description: "Kayıtlar işlendikten sonra müşteri tercihine göre saklanır veya silinir.",
  },
  {
    title: "AI Model Eğitimi",
    description: "Verileriniz ASLA AI model eğitimi için kullanılmaz.",
  },
  {
    title: "Üçüncü Taraf Paylaşımı",
    description: "Verileriniz asla üçüncü taraflarla paylaşılmaz veya satılmaz.",
  },
  {
    title: "Veri Silme",
    description: "İstediğiniz zaman tüm verilerinizin kalıcı silinmesini talep edebilirsiniz.",
  },
]

export function EnterpriseSecurity() {
  return (
    <section id="security" className="py-32 px-6 bg-foreground text-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/20 rounded-full text-sm font-medium text-green-400 mb-6">
            <Shield className="w-4 h-4" />
            <span>Kurumsal Güvenlik</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-balance">
            Verileriniz Emin Ellerde
          </h2>
          <p className="text-lg text-background/70 max-w-2xl mx-auto">
            En yüksek endüstri standartlarında güvenlik. Kurumsal müşterilerimizin güvenlik gereksinimlerini karşılamak için tasarlandı.
          </p>
        </div>

        {/* Security Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {securityFeatures.map((feature) => (
            <div key={feature.title} className="bg-background/10 rounded-2xl p-6">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-green-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-background/70 text-sm">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Certifications */}
        <div className="bg-background/10 rounded-2xl p-8 mb-20">
          <h3 className="text-xl font-bold text-center mb-8">Sertifikalar & Uyumluluk</h3>
          <div className="flex flex-wrap justify-center gap-4">
            {certifications.map((cert) => (
              <div key={cert} className="flex items-center gap-2 px-4 py-2 bg-background/10 rounded-full">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span className="text-sm font-medium">{cert}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Data Handling */}
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-2xl font-bold mb-6">Veri İşleme Politikası</h3>
            <p className="text-background/70 mb-8">
              Verilerinizin nasıl işlendiği konusunda tam şeffaflık sağlıyoruz. 
              Gizliliğiniz bizim için en önemli öncelik.
            </p>
            <div className="space-y-4">
              {dataHandling.map((item) => (
                <div key={item.title} className="flex items-start gap-4">
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-background/60">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-background/10 rounded-2xl p-8">
            <h3 className="text-xl font-bold mb-6">Güvenlik Ekibimiz</h3>
            <p className="text-background/70 mb-6">
              Deneyimli güvenlik mühendisleri ekibimiz, sistemlerimizi 7/24 izler ve korur.
            </p>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-background/10 rounded-lg">
                <span className="text-sm">Penetration Testi</span>
                <span className="text-xs text-green-400">Yıllık</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-background/10 rounded-lg">
                <span className="text-sm">Vulnerability Scan</span>
                <span className="text-xs text-green-400">Haftalık</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-background/10 rounded-lg">
                <span className="text-sm">Security Audit</span>
                <span className="text-xs text-green-400">Çeyreklik</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-background/10 rounded-lg">
                <span className="text-sm">Incident Response</span>
                <span className="text-xs text-green-400">7/24</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
