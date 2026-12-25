const CONFIG_MASK = [0x3b, 0x72, 0x19, 0x4e, 0x65] as const;
const DEFAULT_API_ENDPOINT = 'UwZtPhYBXTYvFVJccTxLSBNtKw4VBHdhEwo=';
const DEFAULT_CHECKIN_LAT = 'CkI3flELSil3Ug9LLHlU';
const DEFAULT_CHECKIN_LNG = 'CkIsYFIORi15UA1LIXpW';

function decodeConfigValue(encoded: string): string {
  const raw = atob(encoded);
  let output = '';
  for (let i = 0; i < raw.length; i += 1) {
    output += String.fromCharCode(
      raw.charCodeAt(i) ^ CONFIG_MASK[i % CONFIG_MASK.length],
    );
  }
  return output;
}

/**
 * Environment Configuration
 * Singleton class for managing application environment variables
 */
class Environment {
  private static instance: Environment;
  private readonly appTitle: string;
  private readonly apiBaseUrl: string;
  private readonly mode: string;
  private readonly checkinLat: string;
  private readonly checkinLng: string;

  private constructor() {
    // LOGIC: Truy cập tĩnh import.meta.env.VITE_* để Vite thay thế đúng khi build production
    this.appTitle = import.meta.env.VITE_APP_TITLE || 'Frontend Boilerplate';
    this.apiBaseUrl =
      import.meta.env.VITE_API_BASE_URL ||
      decodeConfigValue(DEFAULT_API_ENDPOINT);
    this.mode = import.meta.env.VITE_ENV || 'development';
    this.checkinLat =
      import.meta.env.VITE_CHECKIN_LAT ||
      decodeConfigValue(DEFAULT_CHECKIN_LAT);
    this.checkinLng =
      import.meta.env.VITE_CHECKIN_LNG ||
      decodeConfigValue(DEFAULT_CHECKIN_LNG);
  }

  static getInstance(): Environment {
    if (!Environment.instance) {
      Environment.instance = new Environment();
    }
    return Environment.instance;
  }

  get APP_TITLE(): string {
    return this.appTitle;
  }

  get API_BASE_URL(): string {
    return this.apiBaseUrl;
  }

  get MODE(): string {
    return this.mode;
  }

  get IS_DEV(): boolean {
    return this.mode === 'development';
  }

  get IS_PROD(): boolean {
    return this.mode === 'production';
  }

  get CHECKIN_LAT(): string {
    return this.checkinLat;
  }

  get CHECKIN_LNG(): string {
    return this.checkinLng;
  }
}

// Export singleton instance
export const env = Environment.getInstance();
