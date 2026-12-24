import { Zap } from 'lucide-react';

export function ZapBox() {
  return (
    <div className="de-widget-header" style={{ borderBottomColor: 'rgba(125,211,252,0.18)' }}>
      <Zap className="w-4 h-4" style={{ color: '#7dd3fc' }} />
      <span className="de-widget-title ml-2" style={{ color: '#f8fbff' }}>GameEngin Console</span>
      <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(125,211,252,0.12)', color: '#7dd3fc', border: '1px solid rgba(125,211,252,0.22)' }}>
        Runtime-first
      </span>
    </div>
  );
}
