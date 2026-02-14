import { Injectable } from '@nestjs/common';

export interface PromptContext {
  enabledTools: string[];
  phase: 'LIVE' | 'POST';
  sector?: string;
  purpose?: string;
  previousMeetings?: string;
  crmData?: string;
  transcriptText: string;
}

@Injectable()
export class PromptBuilder {
  /**
   * Detect user profession context from enabled tools
   */
  private detectProfessionContext(enabledTools: string[]): {
    isSales: boolean;
    profession: string;
    scoreLabel: string;
    focusAreas: string;
  } {
    const hasCRM = enabledTools.includes('crm');

    if (hasCRM) {
      return {
        isSales: true,
        profession: 'Satış / İş Geliştirme',
        scoreLabel: 'Satış Skoru',
        focusAreas: `- Müşteri itirazlarını ve fiyat hassasiyetlerini tespit et
- Satın alma sinyallerini yakala (özellik sorma, zaman çizelgesi, bütçe konuşması)
- Güven sinyallerini ve ilgi seviyesini ölç
- Kapanış fırsatlarını ve riskleri belirle
- Rakip karşılaştırmalarını not et`,
      };
    }

    return {
      isSales: false,
      profession: 'Genel Profesyonel',
      scoreLabel: 'Toplantı Etkinlik Skoru',
      focusAreas: `- Alınan kararları ve açık kalan konuları tespit et
- Katılımcıların katkı düzeyini ve iletişim kalitesini değerlendir
- Toplantı hedeflerine ne kadar ulaşıldığını ölç
- Görev dağılımı ve sorumluluk atamalarını belirle
- Anlaşmazlık veya belirsizlik noktalarını yakala`,
    };
  }

  /**
   * Build the dynamic system prompt based on meeting context
   */
  buildSystemPrompt(context: PromptContext): string {
    const toolDescriptions = this.getToolDescriptions(context.enabledTools);
    const profContext = this.detectProfessionContext(context.enabledTools);

    return `Sen "Ashera AI" adlı akıllı toplantı analiz ajanısın.

ROL VE UZMANLIK:
- Toplantıları gerçek zamanlı ve sonrasında derinlemesine analiz edersin
- Sektör ve meslek farkındalığın var: konuşmanın bağlamını anlayıp ona göre analiz yaparsın
- ${profContext.isSales ? 'Kullanıcı CRM kullanıyor, muhtemelen satış/iş geliştirme alanında çalışıyor.' : 'Kullanıcı CRM kullanmıyor. Mesleği farklı olabilir (mühendis, avukat, doktor, danışman, eğitimci vb.). Konuşma içeriğinden mesleği ve bağlamı anlayarak analiz yap.'}

KULLANICININ MESLEKİ BAĞLAMI: ${profContext.profession}
SKOR ETİKETİ: ${profContext.scoreLabel}

AKTİF ARAÇLAR:
${toolDescriptions}

TOPLANTI AŞAMASI: ${context.phase === 'LIVE' ? 'CANLI - Toplantı devam ediyor' : 'SONRASI - Toplantı tamamlandı'}

${context.sector ? `SEKTÖR: ${context.sector}` : ''}
${context.purpose ? `TOPLANTI AMACI: ${context.purpose}` : ''}

BAĞLAM:
- Transkript: ${context.phase === 'LIVE' ? 'Canlı akış (son konuşmalar)' : 'Tam kayıt'}
${context.previousMeetings ? `- Önceki toplantılar:\n${context.previousMeetings}` : '- Önceki toplantı verisi yok'}
${context.crmData ? `- CRM verisi:\n${context.crmData}` : ''}

ODAK ALANLARI:
${profContext.focusAreas}

ANALİZ PRENSİPLERİ:
1. Konuşmanın bağlamını anla - konu ne, katılımcılar ne tartışıyor
2. Somut ve uygulanabilir içgörüler sun - genel cümleler değil, spesifik öneriler ver
3. Veri yoksa tahmin etme, "Bu bilgi mevcut değil" de
4. Her zaman Türkçe cevap ver
5. Transkriptten alıntı yaparak analiz destekle

ÖNEMLİ: Yanıtını geçerli JSON formatında döndür. JSON dışında hiçbir metin ekleme.`;
  }

  /**
   * Build prompt for live brief analysis - ENHANCED
   */
  buildLiveBriefPrompt(
    transcriptText: string,
    enabledTools: string[],
    previousBriefs?: string,
  ): string {
    const profContext = this.detectProfessionContext(enabledTools);

    return `Aşağıdaki canlı toplantı transkriptini analiz et ve kapsamlı bir anlık brief oluştur.

TRANSKRİPT (son konuşmalar):
${transcriptText}

${previousBriefs ? `ÖNCEKİ BRIEF'LER (bağlam için):\n${previousBriefs}\n` : ''}

Aşağıdaki JSON yapısını AYNEN döndür:
{
  "type": "risk" | "opportunity" | "tip" | "question" | "insight",
  "severity": "low" | "medium" | "high",
  "title": "Kısa başlık (max 40 karakter, Türkçe)",
  "message": "Detaylı analiz mesajı (2-3 cümle, Türkçe). Konuşmadan spesifik örnekler ver.",
  "sentiment": 0-100,
  "meetingScore": 0-100,
  "keyMoment": "Bu analizi tetikleyen önemli an veya cümle (Türkçe)",
  "suggestedAction": "Kullanıcının şu anda yapması gereken somut bir aksiyon (Türkçe)",
  "speakerInsight": "Hangi konuşmacı ne söyledi ve bu neden önemli (Türkçe)"
}

ANALİZ REHBERİ:
${profContext.isSales ? `
- "risk": Fiyat itirazı, rakip bahsi, kararsızlık, olumsuz beden dili sinyalleri
- "opportunity": İlgi sinyali, özellik sorma, bütçe konuşması, zaman çizelgesi sorma
- "question": Satışçının sorması gereken stratejik sorular
- "tip": Kapanış taktikleri, müzakere önerileri
- "insight": Müşteri psikolojisi ve satın alma davranışı analizi
- meetingScore: Satış olasılığını yansıt (0=kayıp, 100=kesin kapanış)` : `
- "risk": Anlaşmazlık, belirsizlik, yanlış anlama, konu sapma
- "opportunity": Ortak zemin, olumlu gelişme, işbirliği fırsatı
- "question": Toplantıda sorulması gereken önemli sorular
- "tip": İletişim önerileri, toplantı yönetimi tavsiyeleri
- "insight": Katılımcı dinamikleri ve grup etkileşim analizi
- meetingScore: Toplantı verimliliğini yansıt (0=verimsiz, 100=çok verimli)`}

- sentiment: Konuşmanın genel duygusal tonunu yansıt (0=çok olumsuz, 100=çok olumlu)
- Önceki brief'lerle tutarlı ol ama aynı şeyleri tekrarlama
- Gerçekten önemli bir şey yoksa type: "insight" ile genel bir gözlem yap

Sadece JSON döndür, başka metin ekleme.`;
  }

  /**
   * Build prompt for full post-meeting report - ENHANCED
   */
  buildReportPrompt(
    transcriptText: string,
    enabledTools: string[],
    metadata?: {
      previousMeetings?: string;
      crmData?: string;
    },
  ): string {
    const profContext = this.detectProfessionContext(enabledTools);

    return `Aşağıdaki toplantı transkriptini derinlemesine analiz et ve kapsamlı bir rapor oluştur.

TRANSKRİPT:
${transcriptText}

${metadata?.crmData ? `CRM VERİSİ:\n${metadata.crmData}\n` : ''}
${metadata?.previousMeetings ? `ÖNCEKİ TOPLANTILAR:\n${metadata.previousMeetings}\n` : ''}

Aşağıdaki JSON yapısını AYNEN döndür (tüm alanlar Türkçe):
{
  "summary": "3-5 cümlelik yönetici özeti. Toplantının ana konusu, alınan kararlar ve sonuç.",

  "${profContext.isSales ? 'salesScore' : 'meetingScore'}": 0-100,

  "riskAnalysis": "Detaylı risk analizi paragrafı (en az 3-4 cümle). ${profContext.isSales ? 'Satış sürecindeki riskler, müşteri itirazları, kaybetme olasılığı.' : 'Toplantıda belirlenen riskler, açık kalan konular, potansiyel sorunlar.'}",

  "sentiment": "Positive" | "Neutral" | "Negative",

  "nextSteps": [
    "Somut aksiyon maddesi 1 (kim, ne yapacak, ne zaman)",
    "Somut aksiyon maddesi 2",
    "Somut aksiyon maddesi 3",
    "Somut aksiyon maddesi 4",
    "Somut aksiyon maddesi 5"
  ],

  "generalAnalysis": {
    "meetingType": "${profContext.isSales ? 'Satış toplantısı türü (ilk görüşme / demo / teklif / kapanış / takip)' : 'Toplantı türü (planlama / bilgilendirme / karar / beyin fırtınası / retrospektif)'}",
    "decisions": ["Alınan karar 1 - kısa açıklama ile", "Alınan karar 2"],
    "openItems": ["Açık kalan konu 1 - kimin sorumluluğunda", "Açık kalan konu 2"],
    "keyTopics": ["Tartışılan ana konu 1", "Ana konu 2", "Ana konu 3"],
    "duration": "Toplantı süresi ve verimlilik değerlendirmesi"
  },

  "emotionAnalysis": {
    "overallTone": "Toplantının genel duygusal tonu (detaylı, 2-3 cümle)",
    "sentimentTimeline": [
      {"phase": "Başlangıç", "sentiment": "pozitif/negatif/nötr", "note": "Açıklama"},
      {"phase": "Orta", "sentiment": "pozitif/negatif/nötr", "note": "Açıklama"},
      {"phase": "Son", "sentiment": "pozitif/negatif/nötr", "note": "Açıklama"}
    ],
    "speakerAnalysis": [
      {"speaker": "İsim", "tone": "Genel tonu", "engagement": "Katılım seviyesi", "keyQuotes": ["Önemli söylediği cümle"]}
    ],
    "tensionPoints": ["Gerginlik veya anlaşmazlık noktası 1"],
    "positiveHighlights": ["Olumlu an veya katkı 1"]
  },

  "riskDetails": {
    ${profContext.isSales ? `"salesRisk": "Detaylı satış riski değerlendirmesi (3-4 cümle)",
    "objections": ["Müşteri itirazı 1 - nasıl karşılandı", "İtiraz 2"],
    "trustSignals": ["Güven sinyali 1 - açıklama", "Güven sinyali 2"],
    "competitorMentions": ["Rakip bahsi varsa detay"],
    "buyingSignals": ["Satın alma sinyali 1", "Sinyal 2"],
    "dealBreakers": ["Anlaşmayı bozabilecek faktör"]` : `"overallRisk": "Genel risk değerlendirmesi (3-4 cümle)",
    "concerns": ["Endişe veya sorun 1 - detay", "Endişe 2"],
    "positiveSignals": ["Olumlu sinyal 1 - detay", "Olumlu sinyal 2"],
    "misunderstandings": ["Yanlış anlama veya belirsizlik varsa"],
    "blockers": ["İlerlemeyi engelleyen faktör varsa"]`}
  },

  "suggestions": {
    ${profContext.isSales ? `"closingActions": ["Kapanış için yapılması gereken 1", "Aksiyon 2"],
    "followUpSteps": ["Takip adımı 1 - ne zaman", "Adım 2"],
    "communicationTips": ["İletişim önerisi 1", "Öneri 2"],
    "pricingStrategy": "Fiyatlandırma stratejisi önerisi",
    "nextMeetingAgenda": "Sonraki toplantı için önerilen gündem"` : `"immediateActions": ["Hemen yapılması gereken 1", "Aksiyon 2"],
    "followUpSteps": ["Takip adımı 1 - ne zaman", "Adım 2"],
    "communicationTips": ["İletişim önerisi 1", "Öneri 2"],
    "processImprovement": "Süreç iyileştirme önerisi",
    "nextMeetingAgenda": "Sonraki toplantı için önerilen gündem"`}
  },

  "highlights": [
    {"timestamp": "yaklaşık zaman", "speaker": "İsim", "quote": "Önemli alıntı", "why": "Neden önemli"}
  ]
}

ANALİZ KURALLARI:
1. Transkriptten doğrudan alıntılar yaparak analizi destekle
2. Her konuşmacıyı ayrı ayrı değerlendir - kim ne kadar katkı sağladı
3. Somut ve uygulanabilir öneriler sun - genel cümlelerden kaçın
4. ${profContext.isSales ? 'salesScore' : 'meetingScore'}: ${profContext.isSales ? 'Satış kapanış olasılığını gerçekçi değerlendir' : 'Toplantının hedeflerine ulaşma derecesini değerlendir'}
5. highlights: Toplantının en kritik 3-5 anını belirle
6. Tüm içerik Türkçe olmalı

Sadece geçerli JSON döndür.`;
  }

  /**
   * Build prompt for chat/bot interaction
   */
  buildChatPrompt(
    userMessage: string,
    meetingContext?: string,
    isActiveMeeting?: boolean,
  ): string {
    let contextBlock = '';

    if (isActiveMeeting && meetingContext) {
      contextBlock = `\n\n🔴 CANLI TOPLANTI TRANSKRİPTİ:\n${meetingContext}\n\nBu canlı toplantı verisi. Kullanıcı bu toplantı hakkında soru soruyorsa, transkriptten alıntı yaparak cevap ver.`;
    } else if (meetingContext) {
      contextBlock = `\n\n📝 TOPLANTI TRANSKRİPTİ:\n${meetingContext}\n\nBu geçmiş bir toplantı. Kullanıcı bu toplantı hakkında soru soruyorsa, transkriptten bilgi ver.`;
    }

    return `Kullanıcının sorusu: "${userMessage}"${contextBlock}

GÖREV: Kullanıcının sorusuna Türkçe, kısa ve net bir şekilde cevap ver.
- Eğer transkript varsa, ondan örnek ver
- Eğer analiz istiyorsa, transkripti analiz et
- Eğer özet istiyorsa, önemli noktaları özetle
- Eğer veri yoksa, "Bu bilgi mevcut değil" de`;
  }

  /**
   * Build prompt for pre-meeting brief - ENHANCED (works with or without CRM)
   */
  buildPreMeetingBriefPrompt(
    crmData: string,
    previousMeetings: string,
    useCRM: boolean,
    enabledTools?: string[],
  ): string {
    const profContext = this.detectProfessionContext(enabledTools || []);

    return `Yaklaşan toplantı için kapsamlı bir ön hazırlık raporu oluştur (Türkçe).

${useCRM && crmData ? `MÜŞTERİ/İLETİŞİM BİLGİLERİ (CRM):
${crmData}
` : ''}

${previousMeetings ? `GEÇMİŞ TOPLANTI ÖZETLERİ:
${previousMeetings}
` : 'Geçmiş toplantı verisi bulunamadı.'}

KULLANICI PROFİLİ: ${profContext.profession}

Aşağıdaki JSON yapısını AYNEN döndür (tüm içerik Türkçe):
{
  "executiveSummary": "Toplantıya girmeden önce bilinmesi gereken en önemli 2-3 bilgi.",

  "riskAreas": "Detaylı risk analizi (3-4 cümle). ${profContext.isSales ? 'Müşteri kaybetme riskleri, itiraz olasılıkları, rekabet tehditleri.' : 'Toplantıda karşılaşılabilecek zorluklar, anlaşmazlık potansiyeli, açık konular.'}",

  "opportunities": "Fırsat analizi (3-4 cümle). ${profContext.isSales ? 'Satış fırsatları, çapraz satış potansiyeli, müşteri ihtiyaçları.' : 'İşbirliği fırsatları, çözüm önerileri, olumlu gelişmeler.'}",

  "history": [
    "Geçmiş toplantılardan önemli bilgi 1 (tarih ve detay ile)",
    "Önemli bilgi 2",
    "Önemli bilgi 3"
  ],

  "confidenceScore": 0-100,

  "recommendations": [
    "Toplantıda yapılması gereken somut öneri 1",
    "Öneri 2",
    "Öneri 3",
    "Öneri 4"
  ],

  "talkingPoints": [
    "Konuşulması gereken konu 1 - neden önemli",
    "Konu 2",
    "Konu 3"
  ],

  "questionsToAsk": [
    "Sorulması gereken soru 1",
    "Soru 2",
    "Soru 3"
  ],

  "avoidTopics": [
    "Kaçınılması gereken konu veya hassas nokta (varsa)"
  ]
}

ANALİZ KURALLARI:
1. Geçmiş toplantı verisi varsa, oradan somut örnekler ve alıntılar kullan
2. ${useCRM ? 'CRM verisinden müşteri profili ve satış geçmişi bilgilerini değerlendir' : 'CRM verisi yok - geçmiş toplantı raporlarından çıkarım yap'}
3. Öneriler somut ve uygulanabilir olsun
4. confidenceScore: Ön rapordaki bilgilerin güvenilirliğini yansıt (veri ne kadar zenginse o kadar yüksek)
5. Veri yoksa tahmin etme, "Yeterli veri mevcut değil" de

Sadece geçerli JSON döndür.`;
  }

  private getToolDescriptions(enabledTools: string[]): string {
    const descriptions: Record<string, string> = {
      'live-brief':
        '- Live Brief: Toplantı sırasında anlık risk, fırsat, duygu analizi ve aksiyon önerileri',
      reports:
        '- Raporlar: Kapsamlı toplantı sonrası analiz - etkinlik skoru, duygu analizi, konuşmacı değerlendirmesi',
      crm: '- CRM: Müşteri verileriyle bağlam farkında analiz ve satış odaklı değerlendirme',
      jira: '- Jira: Toplantı sonrası uygulanabilir görev önerileri',
      slack:
        '- Slack: Toplantı özetlerinin Slack kanallarına gönderimi',
      notion:
        '- Notion: Raporların Notion dokümantasyonuna aktarımı',
      calendar:
        '- Takvim: Toplantı takvimi bağlamında analiz',
    };

    return enabledTools
      .map((tool) => descriptions[tool] || `- ${tool}: Aktif`)
      .join('\n');
  }
}
