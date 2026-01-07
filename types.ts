
export interface Memory {
  id: string;
  title: string;
  content: string;
  timestamp: number;
  imageUrl?: string;
  audioUrl?: string;
  aiReflection?: string;
  moodEmoji: string;
}

export interface AIResponse {
  reflection: string;
  suggestedEmoji: string;
}
