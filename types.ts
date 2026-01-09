
export interface GeneratedApp {
  id: string;
  title: string;
  prompt: string;
  htmlCode: string;
  createdAt: number;
  published: boolean;
}

export interface GenerationState {
  isGenerating: boolean;
  error: string | null;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}
