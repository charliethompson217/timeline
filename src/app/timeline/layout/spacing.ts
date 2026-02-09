import type { Orientation } from '../types';
import type { TickInterval } from '../ticks/interval';

export interface CardSize {
  width: number;
  height: number;
}

export function getBaseOffset(orientation: Orientation, intervalType: TickInterval['type'], side: number): number {
  if (orientation === 'horizontal') {
    return 30;
  }

  const baseLabelOffset = (() => {
    switch (intervalType) {
      case 'giga-year':
        return 70;
      case 'hecto-mega-year':
        return 70;
      case 'deca-mega-year':
        return 70;
      case 'mega-millennium':
        return 70;
      case 'hecto-millennium':
        return 65;
      case 'deca-millennium':
        return 60;
      case 'millennium':
        return 50;
      case 'century':
      case 'decade':
        return 50;
      case 'year':
        return 60;
      case 'month':
        return 80;
      case 'week':
      case 'day':
        return 90;
      default:
        return 70;
    }
  })();

  return side < 0 ? 20 : baseLabelOffset;
}

export function getAxisSize(size: CardSize, orientation: Orientation): number {
  return orientation === 'horizontal' ? size.width : size.height;
}

export function getPerpendicularSize(size: CardSize, orientation: Orientation): number {
  return orientation === 'horizontal' ? size.height : size.width;
}
