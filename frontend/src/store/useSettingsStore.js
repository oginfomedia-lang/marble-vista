import { create } from 'zustand'
import api from '../services/api'

const useSettingsStore = create((set, get) => ({
  settings: null,
  loading: false,

  fetchSettings: async (force = false) => {
    if (get().settings && !force) return;   // already loaded
    set({ loading: true });
    try {
      const r = await api.get('/settings');
      set({ settings: r.data.data });
    } catch {
      set({ settings: {} });
    } finally {
      set({ loading: false });
    }
  },

  updateSettings: async (data) => {
    await api.put('/settings', data);
    set({ settings: { ...get().settings, ...data } });
  },
}));

export default useSettingsStore;
