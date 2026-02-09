import { useMemo, useState } from 'react';
import { ActionIcon, Button, Checkbox, Group, Modal, Stack, Text, Tooltip } from '@mantine/core';
import { IconFilters } from '@tabler/icons-react';

interface FilterModalProps {
  categories: string[];
  selectedCategories: string[];
  onChangeSelectedCategories: (nextSelected: string[]) => void;
  eventCountsByCategory?: Record<string, number>;
}

export function FilterModal({
  categories,
  selectedCategories,
  onChangeSelectedCategories,
  eventCountsByCategory,
}: FilterModalProps) {
  const [opened, setOpened] = useState(false);

  const categorySet = useMemo(() => new Set(selectedCategories), [selectedCategories]);

  const toggleCategory = (category: string) => {
    if (categorySet.has(category)) {
      onChangeSelectedCategories(selectedCategories.filter((c) => c !== category));
    } else {
      onChangeSelectedCategories([...selectedCategories, category]);
    }
  };

  const selectAll = () => onChangeSelectedCategories(categories);
  const selectNone = () => onChangeSelectedCategories([]);

  return (
    <>
      <Tooltip label="Filters" position="left">
        <ActionIcon
          aria-label="Open filters"
          variant="filled"
          radius="xl"
          size="lg"
          onClick={() => setOpened(true)}
          style={{
            position: 'absolute',
            right: 20,
            bottom: 20,
            zIndex: 50,
            boxShadow: '0 10px 24px rgba(0,0,0,0.25)',
          }}
        >
          <IconFilters size={18} />
        </ActionIcon>
      </Tooltip>

      <Modal opened={opened} onClose={() => setOpened(false)} title="Filters" centered>
        <Stack gap="sm">
          <Text size="sm" c="dimmed">
            Toggle categories to show/hide events on the timeline.
          </Text>

          <Group justify="space-between">
            <Button size="xs" variant="light" onClick={selectAll}>
              Select all
            </Button>
            <Button size="xs" variant="subtle" color="gray" onClick={selectNone}>
              Select none
            </Button>
          </Group>

          <Stack gap="xs">
            {categories.map((category) => {
              const checked = categorySet.has(category);
              const count = eventCountsByCategory?.[category];
              const label = typeof count === 'number' ? `${category} (${count})` : category;

              return (
                <Checkbox key={category} label={label} checked={checked} onChange={() => toggleCategory(category)} />
              );
            })}
          </Stack>

          <Button variant="light" onClick={() => setOpened(false)}>
            Done
          </Button>
        </Stack>
      </Modal>
    </>
  );
}
