export type PresetId = 'auto' | 'assignment' | 'schedule' | 'announcement';

export type ThemeMode = 'dark' | 'light';

export interface PresetOption {
  id: PresetId;
  label: string;
  description: string;
  recommendedTheme: ThemeMode;
}

export interface QuickSample {
  id: string;
  label: string;
  preset: PresetId;
  recommendedTheme: ThemeMode;
  text: string;
}

export interface ImageAttachment {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  base64Data: string;
  previewUrl: string;
}

export type OutputTab = 'preview' | 'code';

export type PreviewViewport = 'desktop' | 'mobile';
