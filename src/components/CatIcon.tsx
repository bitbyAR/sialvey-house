import { categoryColor, categoryIcon } from '@/lib/icons';
import type { Category } from '@/lib/types';

export function CatIcon({ category }: { category: Category | undefined }) {
  return (
    <span className={`cat-icon ${category?.type ?? ''}`} aria-hidden="true"
      style={{ '--cat': categoryColor(category) } as React.CSSProperties}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d={categoryIcon(category)} />
      </svg>
    </span>
  );
}
