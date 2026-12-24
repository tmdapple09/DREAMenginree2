import DreamWord from '@/components/ui/dream.DreamWord';

export function EditBox() {
  return (
    <div style={{ flex: 1 }}>
      <h1 style={{ fontSize: 18, fontWeight: 800, color: 'rgba(220,235,255,0.97)', margin: 0, lineHeight: 1.1 }}>
        Edit Profile<DreamWord />
      </h1>
      <p style={{ fontSize: 11, color: 'rgba(140,170,220,0.60)', margin: 0, lineHeight: 1 }}>
        Arrange Dreams and choose what View Profile exposes
      </p>
    </div>
  );
}
