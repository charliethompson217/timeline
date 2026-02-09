import type { EventPosition, Orientation, ViewportState } from '../types';
import { computeEventPositions } from './computeEventPositions';
import type { TickInterval } from '../ticks/interval';
import type { PreparedEventForLayout } from './prepareEventsForLayout';

export function calculateVisibleEvents({
  events,
  viewport,
  orientation,
  containerSize,
  cardSizes,
  axisBuffer,
  stackBuffer,
  tickInterval,
}: {
  events: PreparedEventForLayout[];
  viewport: ViewportState;
  orientation: Orientation;
  containerSize: number;
  cardSizes: Record<string, { width: number; height: number }>;
  axisBuffer: number;
  stackBuffer: number;
  tickInterval: TickInterval;
}): EventPosition[] {
  return computeEventPositions({
    events,
    viewport,
    orientation,
    containerSize,
    cardSizes,
    axisBuffer,
    stackBuffer,
    tickInterval,
  });
}
