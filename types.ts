
export interface SubtitleBlock {
  id: number;
  time: string;
  text: string;
}

export interface TranslationOptionsState {
  isNative: boolean;
  isConversational: boolean;
  isConceptual: boolean;
}
