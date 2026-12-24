'use client';

import { ToggleButton } from '@/components/ui/dream.ToggleButton';

export function Toggle({ value, onToggle, label }: {value: boolean; onToggle: () => void; label: string}) {
  return (
    <ToggleButton value={value} label={label} onToggle={onToggle} />
  );
}
