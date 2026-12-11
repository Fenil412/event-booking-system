import { create } from 'zustand';

function readBoolPref(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    if (val === 'true') return true;
    if (val === 'false') return false;
  } catch {
    // ignore
  }
  return fallback;
}

export const useUiStore = create((set) => ({
  sidebarCollapsed: false,
  eventsLayout: 'grid',
  commandMenuOpen: false,
  snowfallEnabled: readBoolPref('velora_snowfall', false),
  cursorEnabled: readBoolPref('velora_custom_cursor', true),
  hideNativeCursor: readBoolPref('velora_hide_native_cursor', false),

  toggleSidebarCollapsed: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

  setEventsLayout: (layout) =>
    set({ eventsLayout: layout === 'list' ? 'list' : 'grid' }),

  setCommandMenuOpen: (open) => set({ commandMenuOpen: Boolean(open) }),
  toggleCommandMenu: () =>
    set((state) => ({ commandMenuOpen: !state.commandMenuOpen })),

  setSnowfallEnabled: (enabled) => {
    const next = Boolean(enabled);
    try {
      localStorage.setItem('velora_snowfall', String(next));
    } catch {
      // ignore
    }
    set({ snowfallEnabled: next });
  },

  setCursorEnabled: (enabled) => {
    const next = Boolean(enabled);
    try {
      localStorage.setItem('velora_custom_cursor', String(next));
    } catch {
      // ignore
    }
    set({ cursorEnabled: next });
  },

  setHideNativeCursor: (enabled) => {
    const next = Boolean(enabled);
    try {
      localStorage.setItem('velora_hide_native_cursor', String(next));
    } catch {
      // ignore
    }
    set({ hideNativeCursor: next });
  },
}));

export default useUiStore;
