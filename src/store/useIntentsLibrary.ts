import { create } from 'zustand';

export type LibraryIntent = {
  id: string;
  name: string;
  keywords: string[];
  color?: string;
};

type IntentsLibraryState = {
  intents: LibraryIntent[];
  addIntent: (name: string, keywords: string[]) => void;
  updateIntent: (id: string, name: string, keywords: string[]) => void;
  deleteIntent: (id: string) => void;
  getIntent: (id: string) => LibraryIntent | undefined;
};

// Default library intents
const DEFAULT_INTENTS: LibraryIntent[] = [
  {
    id: 'greeting',
    name: 'Приветствие',
    keywords: ['привет', 'здравствуй', 'добрый день', 'добрый вечер', 'hi', 'hello'],
    color: '#10b981'
  },
  {
    id: 'goodbye',
    name: 'Прощание',
    keywords: ['пока', 'до свидания', 'bye', 'досвидос'],
    color: '#ef4444'
  },
  {
    id: 'yes',
    name: 'Согласие',
    keywords: ['да', 'согласен', 'ок', 'хорошо', 'yes'],
    color: '#22c55e'
  },
  {
    id: 'no',
    name: 'Отказ',
    keywords: ['нет', 'не хочу', 'отказ', 'no'],
    color: '#ef4444'
  },
];

export const useIntentsLibrary = create<IntentsLibraryState>((set, get) => ({
  intents: DEFAULT_INTENTS,

  addIntent: (name: string, keywords: string[]) => {
    const newIntent: LibraryIntent = {
      id: `custom-${Date.now()}`,
      name,
      keywords,
      color: `hsl(${Math.random() * 360}, 70%, 60%)`
    };
    set({ intents: [...get().intents, newIntent] });
  },

  updateIntent: (id: string, name: string, keywords: string[]) => {
    set({
      intents: get().intents.map(intent =>
        intent.id === id ? { ...intent, name, keywords } : intent
      )
    });
  },

  deleteIntent: (id: string) => {
    set({ intents: get().intents.filter(intent => intent.id !== id) });
  },

  getIntent: (id: string) => {
    return get().intents.find(intent => intent.id === id);
  },
}));
