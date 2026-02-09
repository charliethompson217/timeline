import { Paper, Text, Stack, Group, ActionIcon, Button } from '@mantine/core';
import { X } from 'lucide-react';
import { useState } from 'react';
import type { Orientation } from '../types';

const HIDE_COOKIE_NAME = 'timelineInstructionsHidden';

const getCookieValue = (name: string) => {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.split('; ').find((entry) => entry.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : null;
};

const setCookieValue = (name: string, value: string, days: number) => {
  if (typeof document === 'undefined') return;
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
};

interface TimelineInstructionsProps {
  orientation: Orientation;
}

export function TimelineInstructions({ orientation }: TimelineInstructionsProps) {
  const [visible, setVisible] = useState(() => getCookieValue(HIDE_COOKIE_NAME) !== '1');

  if (!visible) return null;

  const isHorizontal = orientation === 'horizontal';
  const handleHidePermanently = () => {
    setCookieValue(HIDE_COOKIE_NAME, '1', 365);
    setVisible(false);
  };

  return (
    <Paper
      shadow="md"
      p="md"
      radius="md"
      withBorder
      style={{
        position: 'absolute',
        top: 20,
        right: 20,
        maxWidth: 300,
        zIndex: 1000,
      }}
    >
      <Group justify="space-between" mb="xs">
        <Text size="sm" fw={600}>
          How to Navigate
        </Text>
        <ActionIcon
          variant="subtle"
          color="gray"
          size="sm"
          onClick={() => setVisible(false)}
          aria-label="Close instructions"
        >
          <X size={16} />
        </ActionIcon>
      </Group>

      <Stack gap="xs">
        {isHorizontal ? (
          <>
            <Text size="xs" c="dimmed">
              <strong>Zoom:</strong> Mouse wheel or two fingers up/down
            </Text>
            <Text size="xs" c="dimmed">
              <strong>Pan:</strong> Click and drag, or one finger swipe
            </Text>
          </>
        ) : (
          <>
            <Text size="xs" c="dimmed">
              <strong>Zoom:</strong> Two fingers left/right
            </Text>
            <Text size="xs" c="dimmed">
              <strong>Pan:</strong> One finger swipe up/down
            </Text>
          </>
        )}
        <Text size="xs" c="dimmed">
          <strong>Details:</strong> Click any event card
        </Text>
      </Stack>
      <Group justify="flex-end" mt="xs">
        <Button
          variant="subtle"
          color="gray"
          size="xs"
          px={6}
          onClick={handleHidePermanently}
          aria-label="Don't show instructions again"
        >
          Don't show again
        </Button>
      </Group>
    </Paper>
  );
}
