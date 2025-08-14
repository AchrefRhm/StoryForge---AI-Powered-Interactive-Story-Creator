export interface Character {
  id: string;
  name: string;
  description: string;
  personality: string;
  role: 'protagonist' | 'antagonist' | 'supporting';
  traits: string[];
}

export interface Setting {
  id: string;
  name: string;
  description: string;
  timePeriod: string;
  mood: 'light' | 'dark' | 'mysterious' | 'adventurous' | 'romantic';
  environment: string;
}

export interface PlotPoint {
  id: string;
  title: string;
  description: string;
  type: 'beginning' | 'conflict' | 'climax' | 'resolution';
  tension: number; // 1-10
}

export interface StoryChoice {
  id: string;
  text: string;
  consequence: string;
  nextNodeId: string;
}

export interface StoryNode {
  id: string;
  content: string;
  choices: StoryChoice[];
  isEnding: boolean;
  endingType?: 'happy' | 'tragic' | 'mysterious' | 'neutral';
}

export interface Story {
  id: string;
  title: string;
  description: string;
  characters: Character[];
  setting: Setting;
  plotPoints: PlotPoint[];
  nodes: StoryNode[];
  rootNodeId: string;
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
}