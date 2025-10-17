import { create } from 'zustand';
import { botsAPI } from '../services/api';

type Bot = {
  id: string;
  name: string;
  description?: string;
  flowData?: { nodes: any[]; edges: any[] };
  telegramBotToken?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

type BotsState = {
  bots: Bot[];
  currentBot: Bot | null;
  isLoading: boolean;
  error: string | null;
  fetchBots: () => Promise<void>;
  fetchBot: (id: string) => Promise<void>;
  createBot: (name: string, description?: string) => Promise<Bot>;
  updateBot: (id: string, data: Partial<Bot>) => Promise<void>;
  deleteBot: (id: string) => Promise<void>;
  setCurrentBot: (bot: Bot | null) => void;
  clearError: () => void;
};

export const useBotsStore = create<BotsState>((set, get) => ({
  bots: [],
  currentBot: null,
  isLoading: false,
  error: null,

  fetchBots: async () => {
    set({ isLoading: true, error: null });
    try {
      const bots = await botsAPI.getAll();
      set({ bots, isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to fetch bots', 
        isLoading: false 
      });
    }
  },

  fetchBot: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const bot = await botsAPI.getOne(id);
      set({ currentBot: bot, isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to fetch bot', 
        isLoading: false 
      });
    }
  },

  createBot: async (name: string, description?: string) => {
    set({ isLoading: true, error: null });
    try {
      const bot = await botsAPI.create({ name, description });
      set({ 
        bots: [bot, ...get().bots], 
        currentBot: bot,
        isLoading: false 
      });
      return bot;
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to create bot', 
        isLoading: false 
      });
      throw error;
    }
  },

  updateBot: async (id: string, data: Partial<Bot>) => {
    set({ isLoading: true, error: null });
    try {
      const updatedBot = await botsAPI.update(id, data);
      set({ 
        bots: get().bots.map(b => b.id === id ? updatedBot : b),
        currentBot: get().currentBot?.id === id ? updatedBot : get().currentBot,
        isLoading: false 
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to update bot', 
        isLoading: false 
      });
      throw error;
    }
  },

  deleteBot: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await botsAPI.delete(id);
      set({ 
        bots: get().bots.filter(b => b.id !== id),
        currentBot: get().currentBot?.id === id ? null : get().currentBot,
        isLoading: false 
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to delete bot', 
        isLoading: false 
      });
    }
  },

  setCurrentBot: (bot: Bot | null) => set({ currentBot: bot }),

  clearError: () => set({ error: null }),
}));

