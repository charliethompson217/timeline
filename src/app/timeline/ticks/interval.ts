import { DAY_SCALE, YEAR_SCALE, getTimeRangeYears } from '../utils/timelineDate';

export interface TickInterval {
  value: number;
  type:
    | 'giga-year'
    | 'hecto-mega-year'
    | 'deca-mega-year'
    | 'mega-millennium'
    | 'hecto-millennium'
    | 'deca-millennium'
    | 'millennium'
    | 'century'
    | 'decade'
    | 'year'
    | 'month'
    | 'week'
    | 'day';
}

export function calculateTickInterval(timeRange: number, containerSize: number): TickInterval {
  const rangeYears = getTimeRangeYears(0, timeRange);

  const MIN_LABEL_SPACING = 100;

  const maxTicks = Math.floor(containerSize / MIN_LABEL_SPACING);

  const minIntervalYears = maxTicks > 0 ? rangeYears / maxTicks : rangeYears;

  const YEAR = YEAR_SCALE;
  const MONTH = YEAR / 12;
  const DAY = DAY_SCALE;

  if (minIntervalYears >= 500_000_000) {
    return { value: 1_000_000_000 * YEAR, type: 'giga-year' };
  }

  if (minIntervalYears >= 250_000_000) {
    return { value: 500_000_000 * YEAR, type: 'giga-year' };
  }

  if (minIntervalYears >= 50_000_000) {
    return { value: 100_000_000 * YEAR, type: 'hecto-mega-year' };
  }

  if (minIntervalYears >= 25_000_000) {
    return { value: 50_000_000 * YEAR, type: 'hecto-mega-year' };
  }

  if (minIntervalYears >= 5_000_000) {
    return { value: 10_000_000 * YEAR, type: 'deca-mega-year' };
  }

  if (minIntervalYears >= 2_500_000) {
    return { value: 5_000_000 * YEAR, type: 'deca-mega-year' };
  }

  if (minIntervalYears >= 500_000) {
    return { value: 1_000_000 * YEAR, type: 'mega-millennium' };
  }

  if (minIntervalYears >= 250_000) {
    return { value: 500_000 * YEAR, type: 'mega-millennium' };
  }

  if (minIntervalYears >= 50_000) {
    return { value: 100_000 * YEAR, type: 'hecto-millennium' };
  }

  if (minIntervalYears >= 25_000) {
    return { value: 50_000 * YEAR, type: 'hecto-millennium' };
  }

  if (minIntervalYears >= 5_000) {
    return { value: 10_000 * YEAR, type: 'deca-millennium' };
  }

  if (minIntervalYears >= 2_500) {
    return { value: 5_000 * YEAR, type: 'deca-millennium' };
  }

  if (minIntervalYears >= 500) {
    return { value: 1_000 * YEAR, type: 'millennium' };
  }

  if (minIntervalYears >= 250) {
    return { value: 500 * YEAR, type: 'millennium' };
  }

  if (minIntervalYears >= 50) {
    return { value: 100 * YEAR, type: 'century' };
  }

  if (minIntervalYears >= 25) {
    return { value: 50 * YEAR, type: 'decade' };
  }

  if (minIntervalYears >= 5) {
    return { value: 10 * YEAR, type: 'decade' };
  }

  if (minIntervalYears >= 2.5) {
    return { value: 5 * YEAR, type: 'year' };
  }

  if (minIntervalYears >= 1) {
    return { value: 2 * YEAR, type: 'year' };
  }

  if (minIntervalYears >= 0.5) {
    return { value: YEAR, type: 'year' };
  }

  if (minIntervalYears >= 0.25) {
    return { value: 6 * MONTH, type: 'month' };
  }

  if (minIntervalYears >= 0.1) {
    return { value: 3 * MONTH, type: 'month' };
  }

  if (minIntervalYears >= 0.05) {
    return { value: MONTH, type: 'month' };
  }

  if (minIntervalYears >= 0.02) {
    return { value: 14 * DAY, type: 'week' };
  }

  if (minIntervalYears >= 0.01) {
    return { value: 7 * DAY, type: 'week' };
  }

  if (minIntervalYears >= 0.005) {
    return { value: 3 * DAY, type: 'day' };
  }

  return { value: DAY, type: 'day' };
}
