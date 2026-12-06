import { AUTH_STORAGE_KEYS } from '@/constants';
import type { Profile, ProfileMeta } from '@/types';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface AppState {
  currentUser: Profile | null;
  profileMeta: ProfileMeta | null;
}

const initialState: AppState = {
  currentUser: null,
  profileMeta: null,
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setCurrentUser: (state, action: PayloadAction<Profile | null>) => {
      state.currentUser = action.payload;
    },
    setProfileMeta: (state, action: PayloadAction<ProfileMeta | null>) => {
      state.profileMeta = action.payload;
    },
    logout: (state) => {
      state.currentUser = null;
      state.profileMeta = null;
      try {
        localStorage.removeItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN);
        localStorage.removeItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN);
      } catch {
        // Ignore localStorage errors
      }
    },
  },
});

export const { setCurrentUser, setProfileMeta, logout } = appSlice.actions;

export default appSlice.reducer;
