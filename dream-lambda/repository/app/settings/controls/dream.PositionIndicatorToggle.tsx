'use client';

import { useState } from 'react';
import { RaisedKnob } from '@/components/ui/dream.RaisedKnob';

const STORAGE_KEY = 'dreamengin:showNavIndicator';

export default function PositionIndicatorToggle( ){
  const [enabled, setEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) return saved !== 'false';
    } catch {  }
    return true;
  });

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try { localStorage.setItem(STORAGE_KEY, String(next)); } catch {  }
  };

  return (
    <div className="de-row">
      <div style={{ flex: 1 }}>
        <div className="text-sm font-semibold" style={{ color: 'var(--de-heading)' }}>
          Show position indicator
        </div>
        <div className="text-xs" style={{ color: 'var(--de-text-dim)' }}>
          Display the current navigation node at the top of the screen while navigating.
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label="Show position indicator"
        onClick={toggle}
        style={{
          width: 44, height: 26, borderRadius: 13, flexShrink: 0,
          background: enabled ? 'var(--de-accent)' : 'rgba(160,195,240,0.3)',
          position: 'relative', cursor: 'pointer', border: 'none', padding: 0,
        }}
      >
        <RaisedKnob mixOn={enabled} />
      </button>
    </div>
  );
}
