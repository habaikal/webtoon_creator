export interface Character {
  name: string;
  desc: string;
}

export interface PanelScript {
  num: number;
  scene: string;
  dialogue: string;
}

export interface Script {
  title: string;
  characters: Character[];
  panels: PanelScript[];
}

export interface PanelData extends PanelScript {
  imageUrl: string | null;
  isGenerating: boolean;
}

export type StyleKey = 'korean' | 'comic' | 'manga' | 'vintage' | 'fantasy' | 'noir';

export interface StyleOption {
  key: StyleKey;
  name: string;
  emoji: string;
  prompt: string;
}

export type GenreKey = 'comedy' | 'satire' | 'selfdev' | 'drama' | 'romance' | 'thriller';

export interface GenreOption {
  key: GenreKey;
  name: string;
}