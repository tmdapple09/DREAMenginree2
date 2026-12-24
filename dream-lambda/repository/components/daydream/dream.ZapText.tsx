import { Zap } from 'lucide-react';

export function ZapText() {
  return (
    <span
      style={{
        fontSize: 11,
        color: "#f59e0b",
        display: "flex",
        alignItems: "center",
        gap: 4,
      }}
    >
      <Zap className="w-3.5 h-3.5" /> Auto-run on change
    </span>
  );
}
