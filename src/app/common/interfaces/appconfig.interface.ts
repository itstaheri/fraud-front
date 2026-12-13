export interface AppConfig {
  baseUrl: string;
}

interface Window {
  appConfig: AppConfig;
}