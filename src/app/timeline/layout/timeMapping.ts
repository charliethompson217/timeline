import type { ViewportState } from '../types';

export function positionToTime(position: number, viewport: ViewportState, containerSize: number): number {
  const halfViewport = (containerSize / 2) * viewport.scale;
  const startTime = viewport.centerTime - halfViewport;
  return startTime + position * viewport.scale;
}

export function timeToPosition(time: number, viewport: ViewportState, containerSize: number): number {
  const halfViewport = (containerSize / 2) * viewport.scale;
  const startTime = viewport.centerTime - halfViewport;
  return (time - startTime) / viewport.scale;
}
