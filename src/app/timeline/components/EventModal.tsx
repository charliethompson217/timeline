import { Modal, Image, Text, Stack, Title, List } from '@mantine/core';
import type { TimelineEvent } from '../types';
import { formatEventDate } from '../utils/dateUtils';

interface EventModalProps {
  event: TimelineEvent | null;
  opened: boolean;
  onClose: () => void;
}

export function EventModal({ event, opened, onClose }: EventModalProps) {
  if (!event) return null;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Title order={3} size="h4">
          {event.title}
        </Title>
      }
      size="lg"
      centered
      radius="lg"
    >
      <Stack gap="md">
        <Image src={event.imageUrl} alt={event.title} radius="md" fit="cover" mah={300} />

        <Text size="sm" c="dimmed">
          {formatEventDate(event.date, {
            includeWeekday: true,
            style: 'long',
          })}
        </Text>

        <Text>{event.description}</Text>

        {event.sources && event.sources.length > 0 && (
          <>
            <Title order={4} size="h6" mt="md">
              Sources & References
            </Title>
            <List size="sm">
              {event.sources.map((source) => (
                <List.Item key={source}>
                  {source.startsWith('http') ? (
                    <a href={source} target="_blank" rel="noopener noreferrer">
                      {source}
                    </a>
                  ) : (
                    source
                  )}
                </List.Item>
              ))}
            </List>
          </>
        )}
      </Stack>
    </Modal>
  );
}
