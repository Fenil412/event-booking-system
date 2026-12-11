import { create } from 'zustand';

export const useUiStore = create((set) => ({
  sidebarCollapsed: false,
  eventsLayout: 'grid',
  commandMenuOpen: false,

  toggleSidebarCollapsed: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

  setEventsLayout: (layout) =>
    set({ eventsLayout: layout === 'list' ? 'list' : 'grid' }),

  setCommandMenuOpen: (open) => set({ commandMenuOpen: Boolean(open) }),
  toggleCommandMenu: () =>
    set((state) => ({ commandMenuOpen: !state.commandMenuOpen })),
}));

export default useUiStore;
