import { useEffect } from 'react';
import { Card, Text, Box } from '@mantine/core';
import { useElementSize } from '@mantine/hooks';
import type { TimelineEvent, Orientation } from '../types';
import { formatEventDate } from '../utils/dateUtils';
import { CARD_MAX_WIDTH } from '../constants';
import classes from './EventCard.module.css';

interface EventCardProps {
  event: TimelineEvent;
  position: number;
  offset: number;
  orientation: Orientation;
  containerSize: number;
  onCardClick: (event: TimelineEvent) => void;
  debugInfo?: {
    width: number;
    height: number;
    baseOffset: number;
    side: number;
    requiredOffset: number;
    overlapCount: number;
  };
}

interface EventCardContentProps {
  event: TimelineEvent;
}

function EventCardContent({ event }: EventCardContentProps) {
  return (
    <>
      <Text size="sm" fw={600} m="0" lineClamp={2}>
        {event.title}
      </Text>

      <Text size="xs" c="dimmed" mt={4}>
        {formatEventDate(event.date, { style: 'short' })}
      </Text>
    </>
  );
}

export function EventCard({
  event,
  position,
  offset,
  orientation,
  containerSize,
  onCardClick,
  debugInfo,
}: EventCardProps) {
  const axisPosition = position * containerSize;

  const isHorizontal = orientation === 'horizontal';
  const isNegativeOffset = offset < 0;

  const cardTransform = isHorizontal
    ? `translate3d(${axisPosition}px, ${offset}px, 0) ${
        isNegativeOffset ? 'translate(-50%, -100%)' : 'translate(-50%, 0)'
      }`
    : `translate3d(${offset}px, ${axisPosition}px, 0) ${
        isNegativeOffset ? 'translate(-100%, -50%)' : 'translate(0, -50%)'
      }`;

  const cardStyle: React.CSSProperties = {
    position: 'absolute',
    maxWidth: CARD_MAX_WIDTH,
    width: 'max-content',
    display: 'inline-block',
    cursor: 'pointer',
    zIndex: 10,
    overflow: 'visible',
    willChange: 'transform',
    ...(isHorizontal
      ? {
          left: 0,
          top: '50%',
          transform: cardTransform,
        }
      : {
          top: 0,
          left: '50%',
          transform: cardTransform,
        }),
  };

  const lineAxisOffset = isHorizontal ? axisPosition : axisPosition;
  const linePerpOffset = Math.min(0, offset);

  const lineStyle: React.CSSProperties = {
    position: 'absolute',
    zIndex: 1,
    willChange: 'transform',
    ...(isHorizontal
      ? {
          left: 0,
          top: '50%',
          width: '2px',
          height: Math.abs(offset),
          transform: `translate3d(${lineAxisOffset}px, ${linePerpOffset}px, 0) translateX(-50%)`,
        }
      : {
          top: 0,
          left: '50%',
          height: '2px',
          width: Math.abs(offset),
          transform: `translate3d(${linePerpOffset}px, ${lineAxisOffset}px, 0) translateY(-50%)`,
        }),
  };

  const lineColor = 'var(--mantine-color-dimmed)';

  return (
    <>
      {/* Line connecting card to axis */}
      <Box style={{ ...lineStyle, backgroundColor: lineColor }} />

      {/* Event card */}
      <Card
        shadow="md"
        padding="5"
        radius="md"
        style={cardStyle}
        onClick={() => onCardClick(event)}
        className={classes.card}
        withBorder
      >
        {debugInfo && (
          <Box
            style={{
              position: 'absolute',
              top: -8,
              left: -8,
              zIndex: 20,
              pointerEvents: 'none',
              background: 'rgba(0, 0, 0, 0.7)',
              color: '#fff',
              fontSize: 10,
              lineHeight: 1.2,
              padding: '4px 6px',
              borderRadius: 4,
              whiteSpace: 'nowrap',
            }}
          >
            {`S${debugInfo.side > 0 ? '+' : '-'} `}
            {`${Math.round(debugInfo.width)}x${Math.round(debugInfo.height)} `}
            {`B${Math.round(debugInfo.baseOffset)} `}
            {`R${Math.round(debugInfo.requiredOffset)} `}
            {`O${debugInfo.overlapCount}`}
          </Box>
        )}
        <EventCardContent event={event} />
      </Card>
    </>
  );
}

interface EventCardMeasurerProps {
  event: TimelineEvent;
  onSizeChange: (eventId: string, size: { width: number; height: number }) => void;
}

export function EventCardMeasurer({ event, onSizeChange }: EventCardMeasurerProps) {
  const { ref: sizeRef, width, height } = useElementSize();

  useEffect(() => {
    if (width === 0 || height === 0) return;
    onSizeChange(event.id, { width, height });
  }, [event.id, height, onSizeChange, width]);

  return (
    <Card
      shadow="md"
      padding="5"
      radius="md"
      style={{ maxWidth: CARD_MAX_WIDTH, width: 'max-content', display: 'inline-block' }}
      className={classes.card}
      withBorder
      ref={sizeRef}
    >
      <EventCardContent event={event} />
    </Card>
  );
}
