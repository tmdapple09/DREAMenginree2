import { Sparkles } from 'lucide-react';

export function SparklesBox() {
  return (
    <div className="de-widget" style={{ borderColor: 'rgba(124,58,237,0.24)' }}>
      <div className="de-widget-header">
        <Sparkles className="w-4 h-4" style={{ color: '#7c3aed' }} />
        <span className="de-widget-title ml-2">Play as Yourself</span>
        <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(124,58,237,0.12)', color: '#7c3aed', border: '1px solid rgba(124,58,237,0.25)' }}>
          Avatar Studio
        </span>
      </div>
      <div className="de-widget-body" style={{ paddingTop: 12 }}>
        <div className='text-xs opacity-70'>Avatar studio retired — visit /daydream/profile to edit your avatar.</div>
      </div>
    </div>
  );
}
