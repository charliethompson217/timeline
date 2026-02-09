import type { EventPosition, Orientation, ViewportState } from '../types';
import type { CardSize } from './spacing';
import { getBaseOffset, getPerpendicularSize } from './spacing';
import { hasAxisOverlap } from './collision';
import type { TickInterval } from '../ticks/interval';
import type { PreparedEventForLayout } from './prepareEventsForLayout';

interface ComputeEventPositionsParams {
  events: PreparedEventForLayout[];
  viewport: ViewportState;
  orientation: Orientation;
  containerSize: number;
  cardSizes: Record<string, CardSize>;
  axisBuffer: number;
  stackBuffer: number;
  tickInterval: TickInterval;
  bufferMultiplier?: number;
}

interface OccupiedSlot {
  time: number;
  offset: number;
  side: number;
  size: CardSize;
}

export function computeEventPositions({
  events,
  viewport,
  orientation,
  containerSize,
  cardSizes,
  axisBuffer,
  stackBuffer,
  tickInterval,
  bufferMultiplier = 2,
}: ComputeEventPositionsParams): EventPosition[] {
  const halfViewport = (containerSize / 2) * viewport.scale;
  const startTime = viewport.centerTime - halfViewport;
  const endTime = viewport.centerTime + halfViewport;
  const timeRange = endTime - startTime;

  if (timeRange <= 0 || containerSize <= 0) {
    return [];
  }

  const bufferZone = timeRange * bufferMultiplier;
  const bufferStartTime = startTime - bufferZone;
  const bufferEndTime = endTime + bufferZone;

  const eventsInBuffer = events.filter((e) => e.time >= bufferStartTime && e.time <= bufferEndTime);

  const occupied: OccupiedSlot[] = [];
  const positions: EventPosition[] = [];

  for (const prepared of eventsInBuffer) {
    const { event, time: eventTime, preferredSide } = prepared;
    const size = cardSizes[event.id];
    if (!size) {
      continue;
    }

    const axisPosition = (eventTime - startTime) / timeRange;
    const axisOverlapsBySide = new Map<number, number>();

    const getRequiredOffset = (side: number) => {
      const baseOffset = getBaseOffset(orientation, tickInterval.type, side);
      const eventPerpSize = getPerpendicularSize(size, orientation);
      const overlappingSlots: OccupiedSlot[] = [];

      for (const occ of occupied) {
        if (Math.sign(occ.offset) !== Math.sign(side)) continue;

        const timeDiff = Math.abs(eventTime - occ.time);
        if (!hasAxisOverlap(timeDiff, viewport.scale, size, occ.size, orientation, axisBuffer)) {
          continue;
        }

        overlappingSlots.push(occ);
      }

      overlappingSlots.sort((a, b) => Math.abs(a.offset) - Math.abs(b.offset));

      let requiredOffset = baseOffset;
      for (const occ of overlappingSlots) {
        const occOffset = Math.abs(occ.offset);
        const occPerpSize = getPerpendicularSize(occ.size, orientation);

        if (requiredOffset + eventPerpSize + stackBuffer <= occOffset) {
          break;
        }

        if (requiredOffset < occOffset + occPerpSize + stackBuffer) {
          requiredOffset = occOffset + occPerpSize + stackBuffer;
        }
      }

      axisOverlapsBySide.set(side, overlappingSlots.length);
      return requiredOffset;
    };

    const preferredOffset = getRequiredOffset(preferredSide);
    const oppositeOffset = getRequiredOffset(-preferredSide);
    const chosenSide = oppositeOffset < preferredOffset ? -preferredSide : preferredSide;
    const offset = chosenSide * (chosenSide === preferredSide ? preferredOffset : oppositeOffset);
    const overlapCount = axisOverlapsBySide.get(chosenSide) ?? 0;

    occupied.push({
      time: eventTime,
      offset,
      side: chosenSide,
      size,
    });

    const isVisible = eventTime >= startTime && eventTime <= endTime;
    positions.push({
      event,
      axisPosition,
      offset,
      visible: isVisible,
      debug: {
        width: size.width,
        height: size.height,
        baseOffset: getBaseOffset(orientation, tickInterval.type, chosenSide),
        side: chosenSide,
        requiredOffset: Math.abs(offset),
        overlapCount,
      },
    });
  }

  return positions.filter((pos) => pos.visible);
}
