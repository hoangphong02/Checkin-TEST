import type { RootState } from '../index';

export const selectCurrentLanguage = (state: RootState) =>
  state.sidebar.currentLanguage;

export const selectIsSidebarMini = (state: RootState) => state.sidebar.isMini;

export const selectIsMobileSidebarOpen = (state: RootState) =>
  state.sidebar.isMobileOpen;
