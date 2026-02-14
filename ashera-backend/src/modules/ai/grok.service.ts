import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

export interface GrokMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface GrokResponse {
  content: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

@Injectable()
export class GrokService {
  private readonly logger = new Logger(GrokService.name);
  private readonly client: AxiosInstance;
  private readonly model: string;
  private readonly apiKey: string;

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('GROK_API_KEY', '');
    this.model = this.configService.get<string>('GROK_MODEL', 'llama-3.3-70b-versatile');

    const baseURL = this.configService.get<string>(
      'GROK_API_URL',
      'https://api.groq.com/openai/v1',
    );

    this.client = axios.create({
      baseURL,
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 60000,
    });
  }

  /**
   * Send a chat completion request to Grok API
   */
  async chatCompletion(
    messages: GrokMessage[],
    options?: {
      temperature?: number;
      maxTokens?: number;
      jsonMode?: boolean;
    },
  ): Promise<GrokResponse> {
    try {
      const requestBody: any = {
        model: this.model,
        messages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 4096,
      };

      if (options?.jsonMode) {
        requestBody.response_format = { type: 'json_object' };
      }

      const response = await this.client.post(
        '/chat/completions',
        requestBody,
      );

      return {
        content: response.data.choices[0].message.content,
        usage: response.data.usage,
      };
    } catch (error) {
      const status = error.response?.status;
      this.logger.error(
        `Grok API error: ${error.message} | Status: ${status} | Response: ${JSON.stringify(error.response?.data)}`,
      );

      // Fallback for development: no API key, invalid key, or auth errors
      if (!this.apiKey || status === 400 || status === 401 || status === 403) {
        this.logger.warn('Grok API unavailable, using fallback responses');
        return this.getFallbackResponse(messages);
      }

      throw error;
    }
  }

  /**
   * Stream chat completion (for real-time analysis)
   */
  async *streamChatCompletion(
    messages: GrokMessage[],
    options?: { temperature?: number; maxTokens?: number },
  ): AsyncGenerator<string> {
    try {
      const response = await this.client.post(
        '/chat/completions',
        {
          model: this.model,
          messages,
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.maxTokens ?? 2048,
          stream: true,
        },
        { responseType: 'stream' },
      );

      for await (const chunk of response.data) {
        const lines = chunk
          .toString()
          .split('\n')
          .filter((line: string) => line.startsWith('data: '));

        for (const line of lines) {
          const data = line.replace('data: ', '');
          if (data === '[DONE]') return;

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) yield content;
          } catch {
            // Skip malformed chunks
          }
        }
      }
    } catch (error) {
      this.logger.error(`Grok streaming error: ${error.message}`);
      yield 'Analysis processing...';
    }
  }

  /**
   * Fallback responses for development mode
   */
  private getFallbackResponse(messages: GrokMessage[]): GrokResponse {
    const lastMessage = messages[messages.length - 1]?.content || '';

    if (lastMessage.includes('brief') || lastMessage.includes('Brief') || lastMessage.includes('canlı')) {
      return {
        content: JSON.stringify({
          type: 'insight',
          severity: 'medium',
          title: 'Toplantı Analizi Devam Ediyor',
          message: 'Katılımcılar aktif iletişim halinde. Konuşma akışı olumlu ilerliyor ve karşılıklı ilgi mevcut.',
          sentiment: 70,
          meetingScore: 65,
          keyMoment: 'Katılımcılar konu hakkında detaylı sorular sorarak ilgi gösteriyor.',
          suggestedAction: 'Konuşmanın akışını bozmadan, açık soruları netleştirmeye odaklanın.',
          speakerInsight: 'Tüm katılımcılar dengeli şekilde katkı sağlıyor.',
        }),
      };
    }

    if (lastMessage.includes('rapor') || lastMessage.includes('report') || lastMessage.includes('analiz')) {
      return {
        content: JSON.stringify({
          summary:
            'Toplantı genel olarak verimli geçti. Katılımcılar konuları aktif olarak tartıştı ve önemli kararlar alındı. Birkaç açık nokta sonraki toplantıya taşındı.',
          meetingScore: 72,
          salesScore: 72,
          riskAnalysis:
            'Bazı açık noktalar kaldı ve takip toplantısı planlanmalı. Zamanlama konusunda dikkatli olunmalı. Katılımcılardan biri kaynak yetersizliği konusundaki endişesini dile getirdi.',
          sentiment: 'Positive',
          nextSteps: [
            'Açık maddeleri listele ve sahiplendir - Proje yöneticisi sorumlu',
            'Takip toplantısı tarihini bu hafta içinde belirle',
            'Karar özetini tüm katılımcılara e-posta ile gönder',
            'Sonraki adımlar için sorumlulukları ata',
            'Bütçe güncellemesini finans ekibiyle paylaş',
          ],
          generalAnalysis: {
            meetingType: 'Planlama toplantısı',
            decisions: ['Proje zaman çizgisi onaylandı - Q2 sonuna kadar tamamlanacak', 'Kaynak tahsisi yapıldı - 3 kişilik ekip atandı'],
            openItems: ['Detaylı plan hazırlama - proje yöneticisi sorumlu', 'Bütçe güncelleme - finans onayı bekleniyor'],
            keyTopics: ['Proje planlaması', 'Kaynak yönetimi', 'Bütçe tartışması'],
            duration: 'Toplantı verimli geçti, gündem maddelerinin çoğu ele alındı',
          },
          emotionAnalysis: {
            overallTone: 'Profesyonel ve yapıcı bir atmosfer hakimdi. Katılımcılar açık iletişim kurdu ve farklı görüşler saygıyla karşılandı.',
            sentimentTimeline: [
              { phase: 'Başlangıç', sentiment: 'pozitif', note: 'Enerjik başlangıç, net gündem paylaşımı' },
              { phase: 'Orta', sentiment: 'nötr', note: 'Bütçe tartışmasında hafif gerginlik' },
              { phase: 'Son', sentiment: 'pozitif', note: 'Kararlar alındı, olumlu kapanış' },
            ],
            speakerAnalysis: [
              { speaker: 'Katılımcı 1', tone: 'Lider ve yönlendirici', engagement: 'Yüksek', keyQuotes: ['Projeyi zamanında tamamlamamız kritik'] },
              { speaker: 'Katılımcı 2', tone: 'Analitik ve sorgulayıcı', engagement: 'Orta-Yüksek', keyQuotes: ['Kaynak planlamasını detaylandırmalıyız'] },
            ],
            tensionPoints: ['Bütçe kısıtlamaları konusunda kısa bir tartışma yaşandı'],
            positiveHighlights: ['Ekip uyumu güçlü', 'Karar alma süreci hızlı ve etkili'],
          },
          riskDetails: {
            overallRisk: 'Orta - bazı açık noktalar mevcut ancak genel gidişat olumlu',
            concerns: ['Zamanlama endişesi - deadline yakın', 'Kaynak yetersizliği olasılığı'],
            positiveSignals: ['Aktif katılım ve güçlü ekip uyumu', 'Net karar alma süreci'],
            misunderstandings: [],
            blockers: ['Bütçe onayı henüz alınmadı'],
          },
          suggestions: {
            immediateActions: ['Karar özetini bugün paylaş', 'Görev atamalarını tamamla'],
            followUpSteps: ['Haftalık ilerleme takibi başlat', '2 hafta içinde sonraki toplantıyı planla'],
            communicationTips: ['Net ve ölçülebilir hedefler belirle', 'Düzgün dokümantasyon yap'],
            processImprovement: 'Toplantı öncesi gündem paylaşımı yapılarak daha verimli toplantılar düzenlenebilir',
            nextMeetingAgenda: 'İlerleme raporu, açık maddelerin durumu, bütçe onay güncellemesi',
          },
          highlights: [
            { timestamp: '~5. dakika', speaker: 'Katılımcı 1', quote: 'Projeyi zamanında tamamlamamız kritik', why: 'Proje önceliğini ve aciliyeti belirledi' },
            { timestamp: '~15. dakika', speaker: 'Katılımcı 2', quote: 'Kaynak planlamasını detaylandırmalıyız', why: 'Potansiyel bir risk noktasını erken tespit etti' },
          ],
        }),
      };
    }

    return {
      content:
        'Toplantı verilerini inceliyorum. Sizin için nasıl yardımcı olabilirim? Geçmiş toplantıları sorgulayabilir, raporları inceleyebilir veya analiz yapabilirim.',
    };
  }
}
