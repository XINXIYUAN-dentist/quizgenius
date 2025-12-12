export interface Flashcard {
  id: string;
  term: string; // English
  definition: string; // Chinese or Meaning
  exampleSentence?: string;
  masteryLevel: number; // 0-5
}

export interface StudySet {
  id: string;
  title: string;
  description: string;
  cards: Flashcard[];
  createdAt: number;
}

export enum Sender {
  User = 'user',
  AI = 'ai'
}

export interface ChatMessage {
  id: string;
  sender: Sender;
  text: string;
  timestamp: number;
  isError?: boolean;
}

export interface AIConfig {
  model: string;
  temperature: number;
}