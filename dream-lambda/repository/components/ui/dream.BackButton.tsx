import { Loader2 } from 'lucide-react';

export function BackButton({ handleSave, isSaving, isPublishing, isDirty }: { handleSave: () => Promise<void>; isSaving: boolean; isPublishing: boolean; isDirty: boolean }) {
  return (
    <button
      onClick={handleSave}
      disabled={isSaving || isPublishing || !isDirty}
      title="Save changes privately — does not update your public profile"
      style={{
        padding: '8px 14px', borderRadius: 10,
        background: 'rgba(255,255,255,0.08)',
        border: '1px solid rgba(255,255,255,0.15)',
        color: 'rgba(200,220,255,0.80)',
        fontWeight: 600, fontSize: 12, cursor: isSaving || isPublishing || !isDirty ? 'default' : 'pointer',
        display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0,
        opacity: isSaving ? 0.7 : isDirty ? 1 : 0.50,
      }}
    >
      {isSaving && <Loader2 size={12} className="animate-spin" />}
      {isDirty ? 'Save Draft' : 'Saved'}
    </button>
  );
}
