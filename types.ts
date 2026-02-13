export interface ShortenResult {
  originalUrl: string;
  shortUrl: string;
  label?: string;
}

export enum AppState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}
