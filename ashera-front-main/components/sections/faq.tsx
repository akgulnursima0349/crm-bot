"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const faqs = [
  {
    question: "Ashera tam olarak ne yapıyor?",
    answer:
      "Ashera, günlük işlerinizi otomatikleştiren kişisel bir AI asistanıdır. Takvim, e-posta, görev yönetimi ve daha birçok aracınızı bağlayarak basit Türkçe sorularla tüm işlerinizi yönetmenizi sağlar.",
  },
  {
    question: "Hangi uygulamalarla çalışıyor?",
    answer:
      "Google Calendar, Gmail, Outlook, Slack, WhatsApp, Notion, Todoist, Asana, Google Drive, Dropbox ve daha birçok popüler uygulama ile entegre çalışır. Sürekli yeni entegrasyonlar ekliyoruz.",
  },
  {
    question: "Verilerim güvende mi?",
    answer:
      "Evet. Tüm verileriniz 256-bit AES şifreleme ile korunur. GDPR ve SOC 2 Type II uyumluyuz. Verileriniz asla AI modeli eğitimi için kullanılmaz ve üçüncü taraflarla paylaşılmaz.",
  },
  {
    question: "Nasıl kullanmaya başlayabilirim?",
    answer:
      "Hemen ücretsiz hesap oluşturun, kullandığınız uygulamaları bağlayın ve sorularınızı sormaya başlayın. Kurulum 2 dakikadan kısa sürer.",
  },
  {
    question: "Türkçe anlıyor mu?",
    answer:
      "Evet! Ashera tam Türkçe desteği sunar. Günlük konuşma dilinizle sorularınızı sorabilir, yanıtları Türkçe alabilirsiniz.",
  },
  {
    question: "Ücretsiz deneme var mı?",
    answer:
      "Evet. Ücretsiz plan ile başlayabilir veya Pro planı 7 gün ücretsiz deneyebilirsiniz. Kredi kartı gerekmez, istediğiniz zaman iptal edebilirsiniz.",
  },
  {
    question: "Mobil uygulama var mı?",
    answer:
      "Şu an web üzerinden ve Slack entegrasyonu ile kullanabilirsiniz. iOS ve Android uygulamaları yakında geliyor.",
  },
  {
    question: "Kurumsal kullanım için uygun mu?",
    answer:
      "Evet. Kurumsal planımız ekip yönetimi, SSO, özel API erişimi ve SLA garantisi sunar. Detaylar için Kurumsal Çözümler sayfamızı ziyaret edin.",
  },
]

export function FAQ() {
  return (
    <section id="faq" className="py-32 px-6 bg-secondary/30">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
            Sıkça Sorulan Sorular
          </h2>
          <p className="text-lg text-muted-foreground">
            Ashera hakkında merak ettikleriniz
          </p>
        </div>

        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={faq.question}
              value={`item-${index}`}
              className="bg-white rounded-xl px-6 border-none shadow-sm"
            >
              <AccordionTrigger className="text-left font-semibold hover:no-underline py-6">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-6 leading-relaxed">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
