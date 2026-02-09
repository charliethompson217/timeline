import { Box, Text } from '@mantine/core';
import type { Orientation, ViewportState } from '../types';
import classes from './TimelineAxis.module.css';

interface TickMark {
  label: string;
  position: number;
}

interface TimelineAxisProps {
  orientation: Orientation;
  tickMarks: TickMark[];
  containerSize: number;
  viewport: ViewportState;
  minTime?: number;
  maxTime?: number;
}

export function TimelineAxis({ orientation, tickMarks, containerSize, viewport, minTime, maxTime }: TimelineAxisProps) {
  const isHorizontal = orientation === 'horizontal';

  const halfViewport = (containerSize / 2) * viewport.scale;
  const startTime = viewport.centerTime - halfViewport;
  const endTime = viewport.centerTime + halfViewport;

  const isStartVisible = minTime !== undefined && minTime >= startTime && minTime <= endTime;
  const isEndVisible = maxTime !== undefined && maxTime >= startTime && maxTime <= endTime;

  const startPosition = minTime !== undefined ? (minTime - startTime) / (endTime - startTime) : 0;
  const endPosition = maxTime !== undefined ? (maxTime - startTime) / (endTime - startTime) : 1;

  const lineStartPos = minTime !== undefined ? Math.max(0, Math.min(1, startPosition)) : 0;
  const lineEndPos = maxTime !== undefined ? Math.max(0, Math.min(1, endPosition)) : 1;

  const axisLineStyle: React.CSSProperties = isHorizontal
    ? {
        position: 'absolute',
        top: '50%',
        left: `${lineStartPos * 100}%`,
        right: `${(1 - lineEndPos) * 100}%`,
        height: '3px',
        backgroundColor: 'var(--mantine-color-default-border)',
        transform: 'translateY(-50%)',
      }
    : {
        position: 'absolute',
        left: '50%',
        top: `${lineStartPos * 100}%`,
        bottom: `${(1 - lineEndPos) * 100}%`,
        width: '3px',
        backgroundColor: 'var(--mantine-color-default-border)',
        transform: 'translateX(-50%)',
      };

  return (
    <>
      {/* Main axis line */}
      <Box style={axisLineStyle} />

      {/* Start endpoint - only show if visible */}
      {isStartVisible && minTime !== undefined && (
        <Box
          style={{
            position: 'absolute',
            ...(isHorizontal
              ? {
                  left: startPosition * containerSize,
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                }
              : {
                  top: startPosition * containerSize,
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                }),
            width: '16px',
            height: '16px',
            borderRadius: '50%',
            backgroundColor: 'var(--mantine-color-blue-6)',
            border: '3px solid var(--mantine-color-default-border)',
            zIndex: 100,
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
          }}
          title="Beginning of the Universe"
        />
      )}

      {/* End endpoint - only show if visible */}
      {isEndVisible && maxTime !== undefined && (
        <Box
          style={{
            position: 'absolute',
            ...(isHorizontal
              ? {
                  left: endPosition * containerSize,
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                }
              : {
                  top: endPosition * containerSize,
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                }),
            width: '16px',
            height: '16px',
            borderRadius: '50%',
            backgroundColor: 'var(--mantine-color-gray-6)',
            border: '3px solid var(--mantine-color-default-border)',
            zIndex: 100,
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
          }}
          title="End of Timeline"
        />
      )}

      {/* Tick marks */}
      {tickMarks.map((tick) => {
        const tickPosition = tick.position * containerSize;

        if (!isFinite(tickPosition)) {
          console.error('Invalid tick position:', tickPosition);
          return null;
        }

        const tickLineStyle: React.CSSProperties = isHorizontal
          ? {
              position: 'absolute',
              left: tickPosition,
              top: '50%',
              width: '2px',
              height: '20px',
              backgroundColor: 'var(--mantine-color-dimmed)',
              transform: 'translate(-50%, -50%)',
            }
          : {
              position: 'absolute',
              top: tickPosition,
              left: '50%',
              height: '2px',
              width: '20px',
              backgroundColor: 'var(--mantine-color-dimmed)',
              transform: 'translate(-50%, -50%)',
            };

        const labelStyle: React.CSSProperties = isHorizontal
          ? {
              position: 'absolute',
              left: tickPosition,
              top: 'calc(50% + 15px)',
              transform: 'translateX(-50%)',
            }
          : {
              position: 'absolute',
              top: tickPosition,
              left: 'calc(50% + 15px)',
              transform: 'translateY(-50%)',
            };

        return (
          <Box key={`${tick.label}-${tick.position}`}>
            <Box style={tickLineStyle} />
            <Text size="xs" c="dimmed" style={labelStyle} className={classes.tickLabel}>
              {tick.label}
            </Text>
          </Box>
        );
      })}
    </>
  );
}
