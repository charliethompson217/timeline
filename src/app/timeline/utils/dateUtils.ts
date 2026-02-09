import type { TimelineDate } from './timelineDate';
import { formatTimelineDate, formatYear } from './timelineDate';

export function formatEventDate(
  date: TimelineDate,
  options: {
    includeWeekday?: boolean;
    includeTime?: boolean;
    style?: 'short' | 'medium' | 'long';
  } = {},
): string {
  const { style = 'medium' } = options;
  return formatTimelineDate(date, style);
}

export function formatEventYear(year: number): string {
  return formatYear(year);
}
