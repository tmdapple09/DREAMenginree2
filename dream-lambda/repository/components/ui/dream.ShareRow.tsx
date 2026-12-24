import ProfileShareButton from '@/components/dream.ProfileShareButton';
import Link from 'next/link';
import { Pencil } from 'lucide-react';

export function ShareRow() {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <ProfileShareButton />
      <Link
        href="/edit-profiledream"
        style={{
          width: 34,
          height: 34,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.75)',
          border: '1.5px solid rgba(0,0,0,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 14,
          textDecoration: 'none',
          color: '#666',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        }}
        title="Return to EditProfileDream"
      >
        <Pencil size={14} />
      </Link>
    </div>
  );
}
