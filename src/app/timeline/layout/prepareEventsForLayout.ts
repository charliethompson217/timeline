import type { TimelineEvent } from '../types';
import { timelineDateToTimestamp } from '../utils/timelineDate';

export interface PreparedEventForLayout {
  event: TimelineEvent;
  time: number;
  preferredSide: 1 | -1;
}

export function prepareEventsForLayout(events: TimelineEvent[]): PreparedEventForLayout[] {
  const sorted = [...events].sort((a, b) => {
    if (a.significance !== b.significance) {
      return a.significance - b.significance;
    }
    return timelineDateToTimestamp(a.date) - timelineDateToTimestamp(b.date);
  });

  return sorted.map((event, index) => ({
    event,
    time: timelineDateToTimestamp(event.date),
    preferredSide: index % 2 === 0 ? 1 : -1,
  }));
}
