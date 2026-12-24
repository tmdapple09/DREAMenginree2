import { buttonStyle } from '@/components/panels/shared';
import { ArrowLeft } from 'lucide-react';
import type { SystemPanelId } from './panelTypes';

export function ArrowButton({ openInSurface }: { openInSurface: (id: SystemPanelId) => void }) {
  return (
    <button type="button" onClick={() => openInSurface('settings')} style={buttonStyle}>
      <ArrowLeft size={16} style={{ color: 'var(--de-heading)' }} />
    </button>
  );
}
