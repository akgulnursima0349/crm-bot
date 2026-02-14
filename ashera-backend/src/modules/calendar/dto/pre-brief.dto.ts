export interface PreBriefResponse {
  available: boolean;
  message?: string;
  brief?: {
    attendees: {
      name: string;
      email: string;
      company?: string;
      title?: string;
      lastInteraction?: string;
    }[];
    pastMeetings: {
      date: string;
      summary: string;
      sentiment: string;
      salesScore: number;
    }[];
    keyInsights: string[];
    recommendations: string[];
    generatedAt: string;
  };
}
