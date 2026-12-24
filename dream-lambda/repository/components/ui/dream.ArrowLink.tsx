import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export function ArrowLink() {
  return (
    <Link href="/settings" className="p-2 -ml-2 rounded-full" style={{ background: 'rgba(160,195,240,0.15)' }}>
      <ArrowLeft className="w-4 h-4" style={{ color: 'var(--de-text)' }} />
    </Link>
  );
}
