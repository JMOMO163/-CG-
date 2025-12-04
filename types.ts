export enum AppLanguage {
  CN = 'CN',
  EN = 'EN'
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '9:16',
  LANDSCAPE = '16:9',
  CLASSIC_PORTRAIT = '3:4',
  CLASSIC_LANDSCAPE = '4:3'
}

export enum ImageResolution {
  RES_1K = '1K',
  RES_2K = '2K',
  RES_4K = '4K'
}

export interface GenerationSettings {
  aspectRatio: AspectRatio;
  resolution: ImageResolution;
}

export interface GenerationRequest {
  prompt: string;
  referenceImage?: string; // Base64
  referenceImageMimeType?: string;
  settings: GenerationSettings;
}

export interface GenerationStep {
  id: string;
  labelCN: string;
  labelEN: string;
  status: 'pending' | 'loading' | 'complete' | 'error';
  details?: string;
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  timestamp: number;
}