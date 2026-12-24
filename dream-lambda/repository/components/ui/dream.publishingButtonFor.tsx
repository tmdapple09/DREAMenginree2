import type { Dispatch } from 'react';
import type { SetStateAction } from 'react';
import type { JSX } from 'react/jsx-runtime';

export function publishingButtonFor(setActiveTab: Dispatch<SetStateAction<"widgets" | "info">>, isSaving: boolean, isPublishing: boolean, activeTab: "widgets" | "info"): (value: "widgets" | "info", index: number, array: readonly ("widgets" | "info")[]) => JSX.Element {
  return (tab) => (
    <button
      key={tab}
      onClick={() => setActiveTab(tab)}
      style={{
        flex: 1, padding: '8px 0',
        background: 'none', border: 'none', cursor: isSaving || isPublishing ? 'default' : 'pointer',
        fontSize: 13, fontWeight: activeTab === tab ? 700 : 500,
        color: activeTab === tab ? '#c8981a' : 'rgba(140,170,220,0.60)',
        borderBottom: activeTab === tab ? '2.5px solid #c8981a' : '2.5px solid transparent',
        transition: 'all 0.15s',
        textTransform: 'capitalize',
      }}
    >
      {tab === 'widgets' ? '⊞ Dreams' : '✎ Info'}
    </button>
  );
}
