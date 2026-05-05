
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface Document {
  id: string;
  name: string;
  content: string;
  uploadDate: Date;
  chatHistory: Message[];
}
