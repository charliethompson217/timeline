import type { TimelineDate } from './utils/timelineDate';

export interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  date: TimelineDate; // Custom timeline date that works across all scales
  imageUrl: string;
  category: string;
  significance: number; // 0 to max int, lower = more important (0 is most significant)
  sources?: string[];
}

// Raw timeline data from JSON (before parsing)
export interface RawTimelineEvent {
  id: string;
  title: string;
  description: string;
  date: string; // ISO date string
  imageUrl: string;
  category: string;
  significance: number;
  sources?: string[];
}

export interface RawTimelineData {
  title: string;
  categories: string[];
  events: RawTimelineEvent[];
}

export interface TimelineData {
  title: string;
  events: TimelineEvent[];
}

export type Orientation = 'horizontal' | 'vertical';

export interface ViewportState {
  // Center of the viewport in time (timestamp units)
  centerTime: number;
  // Zoom level: timestamp units per pixel
  scale: number;
}

export interface EventPosition {
  event: TimelineEvent;
  axisPosition: number;
  offset: number;
  visible: boolean;
  debug?: {
    width: number;
    height: number;
    baseOffset: number;
    side: number;
    requiredOffset: number;
    overlapCount: number;
  };
}
