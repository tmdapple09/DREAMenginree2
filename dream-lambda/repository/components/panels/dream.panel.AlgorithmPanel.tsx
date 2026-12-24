'use client';

import AlgorithmEngine from '@/components/feed/dream.AlgorithmEngine';
import { useDreamSystem } from '@/dreamdmbar/runtime/DreamSystemContext';
import { Cpu } from 'lucide-react';
import { ArrowButton } from '@/components/panels/dream.ArrowButton';



export default function AlgorithmPanel( ){
  const { openInSurface } = useDreamSystem();

  return (
    <div style={{ paddingBottom: 100 }}>
      <header style={{ position: 'sticky', top: 0, zIndex: 10, background: 'rgba(244,248,253,0.92)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(160,195,240,0.2)', padding: '0 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 52 }}>
          <ArrowButton openInSurface={openInSurface} />
          <Cpu size={18} style={{ color: 'var(--de-accent)' }} />
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--de-heading)', lineHeight: 1.1 }}>My Algorithm</div>
            <div style={{ fontSize: 11, color: 'var(--de-text-dim)' }}>You own your feed</div>
          </div>
        </div>
      </header>
      <div className="max-w-2xl mx-auto px-4 py-5 pb-24">
        <AlgorithmEngine />
      </div>
    </div>
  );
}
