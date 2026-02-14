import { PrismaClient, MeetingStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create demo user
  const user = await prisma.user.upsert({
    where: { email: 'demo@ashera.ai' },
    update: {},
    create: {
      email: 'demo@ashera.ai',
      name: 'Demo User',
      avatar: null,
    },
  });

  console.log(`Created user: ${user.email}`);

  // Create tool settings
  const tools = [
    { toolId: 'calendar', enabled: false },
    { toolId: 'reports', enabled: true },
    { toolId: 'live-brief', enabled: true },
    { toolId: 'crm', enabled: false },
    { toolId: 'jira', enabled: false },
    { toolId: 'slack', enabled: false },
    { toolId: 'notion', enabled: false },
  ];

  for (const tool of tools) {
    await prisma.userToolSetting.upsert({
      where: {
        userId_toolId: { userId: user.id, toolId: tool.toolId },
      },
      update: { enabled: tool.enabled },
      create: {
        userId: user.id,
        toolId: tool.toolId,
        enabled: tool.enabled,
      },
    });
  }

  console.log('Created tool settings');

  // Create Meeting 1 with transcript and report
  const meeting1 = await prisma.meeting.create({
    data: {
      userId: user.id,
      meetUrl: 'https://meet.google.com/abc-defg-hij',
      title: 'Ashera Product Demo - Acme Corp',
      status: MeetingStatus.ENDED,
      sector: 'Technology',
      purpose: 'sales',
      enabledTools: ['reports', 'live-brief'],
      startedAt: new Date('2024-05-15T10:00:00Z'),
      endedAt: new Date('2024-05-15T10:45:00Z'),
    },
  });

  const transcript1 = await prisma.transcript.create({
    data: {
      meetingId: meeting1.id,
      title: 'Ashera Product Demo - Acme Corp',
      company: 'Acme Corp',
      duration: '45 dk',
      fullText: `[00:00] John Doe: Merhaba, bugün Ashera'nın yeni özelliklerini inceleyeceğiz.
[02:15] Sarah Smith: Özellikle CRM entegrasyonu tarafını merak ediyoruz.
[03:45] John Doe: Kesinlikle, Salesforce ve HubSpot ile tam uyumlu çalışıyor.
[15:20] Sarah Smith: Peki ya fiyatlandırma? Bütçemizi biraz zorluyor olabilir.
[16:40] John Doe: Kurumsal paketimizde esnek ödeme planlarımız mevcut.`,
      speakers: {
        create: [
          {
            name: 'John Doe',
            content: "Merhaba, bugün Ashera'nın yeni özelliklerini inceleyeceğiz.",
            timestamp: '00:00',
            orderIndex: 0,
          },
          {
            name: 'Sarah Smith',
            content: 'Özellikle CRM entegrasyonu tarafını merak ediyoruz.',
            timestamp: '02:15',
            orderIndex: 1,
          },
          {
            name: 'John Doe',
            content: 'Kesinlikle, Salesforce ve HubSpot ile tam uyumlu çalışıyor.',
            timestamp: '03:45',
            orderIndex: 2,
          },
          {
            name: 'Sarah Smith',
            content: 'Peki ya fiyatlandırma? Bütçemizi biraz zorluyor olabilir.',
            timestamp: '15:20',
            orderIndex: 3,
          },
          {
            name: 'John Doe',
            content: 'Kurumsal paketimizde esnek ödeme planlarımız mevcut.',
            timestamp: '16:40',
            orderIndex: 4,
          },
        ],
      },
    },
  });

  await prisma.report.create({
    data: {
      meetingId: meeting1.id,
      transcriptId: transcript1.id,
      summary:
        'Müşteri yeni platformun yeteneklerinden genel olarak memnun kaldı. Özellikle otomasyon özellikleri ilgilerini çekti.',
      salesScore: 85,
      riskAnalysis:
        'Müşteri fiyat konusunda biraz tereddütlü. Rakiplerle karşılaştırma talep edebilirler.',
      sentiment: 'Positive',
      nextSteps: [
        'Fiyat karşılaştırma tablosu gönder',
        'Teknik ekip ile demo toplantısı ayarla',
        'Salesforce API detaylarını paylaş',
      ],
      generalAnalysis: {
        decisions: [
          'CRM entegrasyonu demoya alınacak',
          'Pilot program başlayacak',
        ],
        openItems: [
          'Bütçe onay süreci',
          'Teknik ekip takvimi',
        ],
      },
      emotionAnalysis: {
        tone: 'Profesyonel ve ilgili',
        hesitation: 'Fiyatlandırma konusunda hafif tereddüt',
        confidence: 'Ürün özelliklerinde yüksek güven',
        stress: 'Düşük',
      },
      riskDetails: {
        salesRisk: 'Orta - fiyat hassasiyeti mevcut',
        objections: [
          'Fiyat yüksek bulunuyor',
          'Rakiplerle karşılaştırma isteniyor',
        ],
        trustSignals: [
          'Demo talebi olumlu',
          'Teknik detay soruları ilgiyi gösteriyor',
        ],
      },
      suggestions: {
        closingActions: [
          'ROI odaklı sunum hazırla',
          'Referans müşteri bağlantısı kur',
        ],
        followUpSteps: [
          '2 gün içinde takip emaili',
          'Teknik demo tarihi belirle',
        ],
        communicationTips: [
          'Fiyat yerine değer odaklı konuşma yap',
          'Başarı hikayeleri paylaş',
        ],
      },
    },
  });

  console.log('Created meeting 1 with transcript and report');

  // Create Meeting 2 with transcript only
  const meeting2 = await prisma.meeting.create({
    data: {
      userId: user.id,
      meetUrl: 'https://meet.google.com/xyz-uvwx-yz',
      title: 'Quarterly Review - Global Tech',
      status: MeetingStatus.ENDED,
      sector: 'Technology',
      purpose: 'technical',
      enabledTools: ['reports'],
      startedAt: new Date('2024-05-14T09:00:00Z'),
      endedAt: new Date('2024-05-14T10:00:00Z'),
    },
  });

  await prisma.transcript.create({
    data: {
      meetingId: meeting2.id,
      title: 'Quarterly Review - Global Tech',
      company: 'Global Tech',
      duration: '60 dk',
      fullText: `[00:30] Mike Ross: Geçen çeyrekteki satış hedeflerimize ulaştık.
[05:10] Rachel Zane: Ancak operasyonel maliyetler %10 arttı.`,
      speakers: {
        create: [
          {
            name: 'Mike Ross',
            content: 'Geçen çeyrekteki satış hedeflerimize ulaştık.',
            timestamp: '00:30',
            orderIndex: 0,
          },
          {
            name: 'Rachel Zane',
            content: 'Ancak operasyonel maliyetler %10 arttı.',
            timestamp: '05:10',
            orderIndex: 1,
          },
        ],
      },
    },
  });

  console.log('Created meeting 2 with transcript');

  // Create Calendar Events
  await prisma.calendarEvent.createMany({
    data: [
      {
        userId: user.id,
        title: 'Sales Discovery - Innovate AI',
        time: '14:00 - 15:00',
        date: '2024-05-20',
        attendees: ['Ali Yılmaz', 'Veli Öz'],
        description: 'İlk tanışma ve ihtiyaç analizi toplantısı.',
        subscribed: true,
      },
      {
        userId: user.id,
        title: 'Follow-up - SkyNet Solutions',
        time: '10:30 - 11:30',
        date: '2024-05-21',
        attendees: ['Ayşe Demir', 'Mehmet Kaya'],
        description: 'Teknik detayların üzerinden geçilmesi.',
        subscribed: true,
      },
    ],
  });

  console.log('Created calendar events');

  // Create CRM Contact
  await prisma.cRMContact.create({
    data: {
      userId: user.id,
      name: 'Sarah Smith',
      company: 'Acme Corp',
      title: 'VP of Sales',
      dealSize: '$50,000',
      email: 'sarah@acmecorp.com',
      history: [
        '2024-05-10: Tanışma toplantısı yapıldı.',
        '2024-05-12: Ürün dokümantasyonu gönderildi.',
      ],
    },
  });

  console.log('Created CRM contact');

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
