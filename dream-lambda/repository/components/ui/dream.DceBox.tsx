import Link from 'next/link';

export function DceBox() {
  return (
    <div style={{ textAlign: 'center', marginTop: 24 }}>
      <Link href="/homedream" style={{ textDecoration: 'none' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #c8981a, #e0b830)',
            boxShadow: '0 4px 20px rgba(200,152,26,0.45)',
            fontSize: 24,
            color: '#fff',
            fontWeight: 800,
            cursor: 'pointer',
          }}
          title="Go to HomeDream"
        >
          ∞
        </div>
      </Link>
    </div>
  );
}
