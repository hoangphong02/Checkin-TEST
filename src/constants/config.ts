const BASE_URL = import.meta.env.BASE_URL;

export const APP_BASE_PATH = BASE_URL.replace(/\/$/, '');

export const CONFIG = {
  LOGO: `${BASE_URL}favicon.svg`,
  BRAND_LOGO: `${BASE_URL}images/logo.png`,
  SATEK_LOGO: `${BASE_URL}images/satek-logo.png`,
  LOGO_ANIMATED: `${BASE_URL}icons/logo-animated.svg`,
  SATEK_WALLET_ICON: `${BASE_URL}icons/satek-wallet-icon.png`,
  NO_AVATAR: `${BASE_URL}images/no-avatar.webp`,
  LOCALE_VI: `${BASE_URL}images/locale-VI.png`,
  LOCALE_EN: `${BASE_URL}images/locale-EN.jpg`,
  NO_IMAGE: `${BASE_URL}images/no-image.png`,
};

export const DATE_FORMAT_DISPLAY = 'DD/MM/YYYY';
export const DATETIME_FORMAT_DISPLAY = 'DD/MM/YYYY HH:mm:ss';
export const DATE_FORMAT_API = 'YYYY-MM-DD';

export const BYTES_PER_KB = 1024;
export const BYTES_PER_MB = 1024 * 1024;

export const MAX_UPLOAD_FILE_SIZE_MB = 5;
export const IMAGE_MAX_DIMENSION_PX = 1920;
export const IMAGE_UPLOAD_QUALITY = 0.85;

export const DEFAULT_LIMIT = 20;
export const LIMIT_OPTIONS = [10, 20, 50];
export const DEFAULT_DEBOUNCE_MS = 300;
export const LONG_DEBOUNCE_MS = 600;
