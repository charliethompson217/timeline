import type { Orientation } from '../types';
import type { CardSize } from './spacing';
import { getAxisSize, getPerpendicularSize } from './spacing';

export function hasAxisOverlap(
  timeDiff: number,
  scale: number,
  sizeA: CardSize,
  sizeB: CardSize,
  orientation: Orientation,
  axisBuffer: number,
): boolean {
  const minAxisSpacing = (getAxisSize(sizeA, orientation) + getAxisSize(sizeB, orientation)) / 2 + axisBuffer;
  return timeDiff < scale * minAxisSpacing;
}

export function hasPerpendicularOverlap(
  offsetDiff: number,
  sizeA: CardSize,
  sizeB: CardSize,
  orientation: Orientation,
  stackBuffer: number,
): boolean {
  const minStackSpacing =
    (getPerpendicularSize(sizeA, orientation) + getPerpendicularSize(sizeB, orientation)) / 2 + stackBuffer;
  return offsetDiff < minStackSpacing;
}

export function isCollision({
  timeDiff,
  offsetDiff,
  scale,
  sizeA,
  sizeB,
  orientation,
  axisBuffer,
  stackBuffer,
  sameSide,
}: {
  timeDiff: number;
  offsetDiff: number;
  scale: number;
  sizeA: CardSize;
  sizeB: CardSize;
  orientation: Orientation;
  axisBuffer: number;
  stackBuffer: number;
  sameSide: boolean;
}): boolean {
  if (!sameSide) return false;
  if (!hasAxisOverlap(timeDiff, scale, sizeA, sizeB, orientation, axisBuffer)) return false;
  return hasPerpendicularOverlap(offsetDiff, sizeA, sizeB, orientation, stackBuffer);
}
