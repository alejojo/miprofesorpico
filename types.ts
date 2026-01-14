
export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export enum CharacterState {
  IDLE = 'idle',
  THINKING = 'thinking',
  TALKING = 'talking',
  HAPPY = 'happy'
}
