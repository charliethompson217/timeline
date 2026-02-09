import { Checkbox, Stack, Title } from '@mantine/core';
import { useState } from 'react';
import { getDebugOverlayEnabled, setDebugOverlayEnabled } from '../utils/debugSettings';

export default function SettingsRoute() {
  const [debugOverlay, setDebugOverlay] = useState(() => getDebugOverlayEnabled());

  const handleToggle = (checked: boolean) => {
    setDebugOverlay(checked);
    setDebugOverlayEnabled(checked);
  };

  return (
    <Stack p="md" gap="md">
      <Title order={1}>Settings</Title>
      <Checkbox
        label="Show timeline card debug overlay"
        checked={debugOverlay}
        onChange={(event) => handleToggle(event.currentTarget.checked)}
      />
    </Stack>
  );
}
