import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type Language = 'vi' | 'en';

interface SidebarState {
  isMini: boolean;
  isMobileOpen: boolean;
  currentLanguage: Language;
}

// Load language from localStorage or default to 'vi'
const getInitialLanguage = (): Language => {
  try {
    const saved = localStorage.getItem('language');
    return saved === 'en' || saved === 'vi' ? saved : 'vi';
  } catch {
    return 'vi';
  }
};

const initialState: SidebarState = {
  isMini: false,
  isMobileOpen: false,
  currentLanguage: getInitialLanguage(),
};

const sidebarSlice = createSlice({
  name: 'sidebar',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.isMini = !state.isMini;
    },
    setSidebarMini: (state, action: PayloadAction<boolean>) => {
      state.isMini = action.payload;
    },
    toggleMobileSidebar: (state) => {
      state.isMobileOpen = !state.isMobileOpen;
    },
    closeMobileSidebar: (state) => {
      state.isMobileOpen = false;
    },
    setLanguage: (state, action: PayloadAction<Language>) => {
      state.currentLanguage = action.payload;
      try {
        localStorage.setItem('language', action.payload);
      } catch {
        // Ignore localStorage errors
      }
    },
    toggleLanguage: (state) => {
      state.currentLanguage = state.currentLanguage === 'vi' ? 'en' : 'vi';
      try {
        localStorage.setItem('language', state.currentLanguage);
      } catch {
        // Ignore localStorage errors
      }
    },
  },
});

export const {
  toggleSidebar,
  setSidebarMini,
  toggleMobileSidebar,
  closeMobileSidebar,
  setLanguage,
  toggleLanguage,
} = sidebarSlice.actions;

export default sidebarSlice.reducer;
