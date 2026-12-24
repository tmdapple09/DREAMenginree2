import Link from 'next/link';
import { cardStyle } from '@/utils/shared';
import type { JSX } from 'react/jsx-runtime';

export function linkFor(): (value: { emoji: string; label: string; href: string; color: string; }, index: number, array: { emoji: string; label: string; href: string; color: string; }[]) => JSX.Element {
  return (item) => (
    <Link
      key={item.href}
      href={item.href}
      style={{ textDecoration: "none" }}
    >
      <div
        style={cardStyle(item)}
      >
        <span style={{ fontSize: 24 }}>{item.emoji}</span>
        <span
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: "var(--de-heading)",
          }}
        >
          {item.label}
        </span>
      </div>
    </Link>
  );
}
