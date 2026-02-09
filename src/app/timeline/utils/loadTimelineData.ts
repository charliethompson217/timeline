import type { RawTimelineData, TimelineEvent } from '../types';
import { parseTimelineDate } from './timelineDate';

export function parseTimelineData(data: RawTimelineData): TimelineEvent[] {
  return data.events.map((event) => {
    const date = parseTimelineDate(event.date);
    const category = event.category.trim();

    if (!category) {
      throw new Error(`Timeline event "${event.id}" is missing a category`);
    }

    return {
      ...event,
      date,
      category,
    };
  });
}

export function validateTimelineEvent(event: unknown): event is TimelineEvent {
  if (typeof event !== 'object' || event === null) return false;

  const e = event as Record<string, unknown>;
  const date = e.date as Record<string, unknown> | null;

  return (
    typeof e.id === 'string' &&
    typeof e.title === 'string' &&
    typeof e.description === 'string' &&
    typeof e.date === 'object' &&
    e.date !== null &&
    date !== null &&
    typeof date.year === 'number' &&
    typeof e.imageUrl === 'string' &&
    typeof e.category === 'string' &&
    typeof e.significance === 'number' &&
    e.significance >= 0 &&
    (e.sources === undefined || Array.isArray(e.sources))
  );
}

export function sortEventsByDate(events: TimelineEvent[]): TimelineEvent[] {
  return [...events].sort((a, b) => {
    if (a.date.year !== b.date.year) {
      return a.date.year - b.date.year;
    }
    if (a.date.month !== b.date.month) {
      return a.date.month - b.date.month;
    }
    return a.date.day - b.date.day;
  });
}

export function filterEventsByDateRange(events: TimelineEvent[], startYear: number, endYear: number): TimelineEvent[] {
  return events.filter((event) => {
    return event.date.year >= startYear && event.date.year <= endYear;
  });
}

export function filterEventsBySignificance(events: TimelineEvent[], maxSignificance: number): TimelineEvent[] {
  return events.filter((event) => event.significance <= maxSignificance);
}
