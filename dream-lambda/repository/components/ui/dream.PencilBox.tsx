import Link from 'next/link';
import { Pencil } from 'lucide-react';

export function PencilBox() {
  return (
    <div style={{ textAlign: 'center', marginTop: 32, padding: '0 16px' }}>
      <Link
        href="/edit-profiledream"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 20px',
          borderRadius: 9999,
          background: 'linear-gradient(135deg, #c8981a, #e0b830)',
          color: '#fff',
          fontWeight: 700,
          fontSize: 14,
          textDecoration: 'none',
          boxShadow: '0 4px 16px rgba(200,152,26,0.35)',
        }}
      >
        <Pencil size={14} />
        Return to EditProfileDream
      </Link>
    </div>
  );
}
