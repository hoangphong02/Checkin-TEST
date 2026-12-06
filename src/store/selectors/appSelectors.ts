import { AUTH_STORAGE_KEYS } from '@/constants';
import type { ProfileSettings } from '@/types';
import type { RootState } from '../index';

/**
 * Selectors for App State
 */
export const selectCurrentUser = (state: RootState) => state.app.currentUser;

export const selectIsAuthenticated = (state: RootState) =>
  Boolean(
    state.app.currentUser ||
    localStorage.getItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN),
  );

export const selectProfileMeta = (state: RootState) => state.app.profileMeta;

export const selectAppSettings = (
  state: RootState,
): ProfileSettings | undefined => state.app.profileMeta?.custom?.settings;
