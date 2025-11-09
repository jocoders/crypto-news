'use client';

import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { useCallback, useRef, KeyboardEvent } from 'react';
import { cn } from '@/lib/utils/style';

export interface Category {
  key: string;
  label: string;
}

export interface NewsCategoryTabsProps {
  categories: Category[];
  activeKey?: string;
  onChange?: (key: string) => void;
  className?: string;
  sticky?: boolean;
}

export const NewsCategoryTabs = ({
  categories,
  activeKey: activeKeyProp,
  onChange,
  className,
  sticky = true,
}: NewsCategoryTabsProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const containerRef = useRef<HTMLDivElement>(null);

  // Determine active category: prop > URL param > first category
  const urlCategory = searchParams.get('category');
  const activeKey =
    activeKeyProp ||
    urlCategory ||
    (categories.length > 0 ? categories[0].key : '');

  // Update URL with new category
  const handleCategoryChange = useCallback(
    (key: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set('category', key);

      router.replace(`${pathname}?${params.toString()}`, { scroll: false });

      if (onChange) {
        onChange(key);
      }
    },
    [pathname, searchParams, router, onChange],
  );

  // Get next category key for keyboard navigation
  const getNextCategoryKey = useCallback(
    (currentKey: string, direction: 'left' | 'right'): string | null => {
      const currentIndex = categories.findIndex((c) => c.key === currentKey);
      if (currentIndex === -1) return null;

      if (direction === 'left') {
        return currentIndex > 0 ? categories[currentIndex - 1].key : null;
      } else {
        return currentIndex < categories.length - 1
          ? categories[currentIndex + 1].key
          : null;
      }
    },
    [categories],
  );

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, categoryKey: string) => {
      let nextKey: string | null = null;

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          nextKey = getNextCategoryKey(categoryKey, 'left');
          break;
        case 'ArrowRight':
          e.preventDefault();
          nextKey = getNextCategoryKey(categoryKey, 'right');
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          handleCategoryChange(categoryKey);
          return;
        default:
          return;
      }

      if (nextKey) {
        const nextButton = containerRef.current?.querySelector(
          `button[data-category-key="${nextKey}"]`,
        ) as HTMLButtonElement | null;
        nextButton?.focus();
      }
    },
    [getNextCategoryKey, handleCategoryChange],
  );

  return (
    <div
      className={cn(
        'relative w-full',
        sticky && 'sticky top-0 z-10 bg-background',
        className,
      )}
      ref={containerRef}
    >
      <div
        className="flex items-center flex-wrap gap-3 px-6 py-3"
        role="tablist"
        aria-label="News categories"
      >
        {categories.map((category) => {
          const isActive = category.key === activeKey;

          return (
            <button
              key={category.key}
              data-category-key={category.key}
              role="tab"
              aria-selected={isActive}
              aria-controls={`news-panel-${category.key}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => handleCategoryChange(category.key)}
              onKeyDown={(e) => handleKeyDown(e, category.key)}
              className={cn(
                'rounded-lg px-5 py-2 text-sm font-medium',
                'transition-all',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
                'focus-visible:ring-warning-solid whitespace-nowrap',
                isActive
                  ? 'bg-primary-solid text-warning-on-warning shadow-sm'
                  : 'bg-canvas-bg text-canvas-text hover:bg-canvas-bg-hover',
              )}
            >
              {category.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
