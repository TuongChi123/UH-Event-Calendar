export type Category = 'All' | 'Athletics' | 'Career' | 'Academic' | 'Social' | 'Health & Wellness';

export interface EventInstance {
  start: string; // ISO date string
  end: string;
}

export interface UHEvent {
  id: number;
  title: string;
  description: string;
  location: string;
  category: Category;
  color: string; // left-border color
  instances: EventInstance[];
  url?: string;
  image?: string;
}

export interface GroupedEvents {
  [date: string]: UHEvent[]; // date key: "YYYY-MM-DD"
}

export const CATEGORY_COLORS: Record<Category, string> = {
  All: '#ffffff',
  Athletics: '#4A90D9',
  Career: '#6BCB77',
  Academic: '#9B72CF',
  Social: '#F4A261',
  'Health & Wellness': '#E76F51',
};

export const CATEGORY_TEXT_COLORS: Record<Category, string> = {
  All: '#ffffff',
  Athletics: '#4A90D9',
  Career: '#6BCB77',
  Academic: '#9B72CF',
  Social: '#F4A261',
  'Health & Wellness': '#E76F51',
};
