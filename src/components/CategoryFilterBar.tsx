import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { ProjectCategory } from '../data/portfolioData';

interface CategoryFilterBarProps {
  categories: ProjectCategory[];
  activeCategory: ProjectCategory;
  counts: Record<ProjectCategory, number>;
  showCounts?: boolean;
  onChange: (category: ProjectCategory) => void;
}

interface IndicatorStyle {
  x: number;
  y: number;
  width: number;
  height: number;
  ready: boolean;
}

export const CategoryFilterBar: React.FC<CategoryFilterBarProps> = ({
  categories,
  activeCategory,
  counts,
  showCounts = true,
  onChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<IndicatorStyle>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  const measureIndicator = useCallback(() => {
    const activeBtn = buttonRefs.current[activeCategory];
    const container = containerRef.current;
    if (!activeBtn || !container) return;

    setIndicator({
      x: activeBtn.offsetLeft,
      y: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
      ready: true,
    });
  }, [activeCategory]);

  useEffect(() => {
    measureIndicator();
    window.addEventListener('resize', measureIndicator);

    const container = containerRef.current;
    let observer: ResizeObserver | null = null;
    if (container && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measureIndicator);
      observer.observe(container);
    }

    return () => {
      window.removeEventListener('resize', measureIndicator);
      observer?.disconnect();
    };
  }, [measureIndicator]);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % categories.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + categories.length) % categories.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = categories.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const nextCategory = categories[nextIndex];
      onChange(nextCategory);
      buttonRefs.current[nextCategory]?.focus();
    }
  };

  return (
    <div className="max-w-full overflow-x-auto pb-1 -mb-1">
      <div
        ref={containerRef}
        role="tablist"
        aria-label="Filter kategori karya"
        className="relative inline-flex items-center gap-1 rounded-xl border border-white/70 bg-white/55 p-1 backdrop-blur-sm dark:border-white/10 dark:bg-[#121D27]/65"
      >
        {/* Indikator tab aktif yang bergeser halus */}
        <span
          aria-hidden="true"
          style={{
            transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
            width: `${indicator.width}px`,
            height: `${indicator.height}px`,
            opacity: indicator.ready ? 1 : 0,
          }}
          className="pointer-events-none absolute top-0 left-0 rounded-lg bg-white shadow-sm transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] dark:bg-[#213342]"
        />

        {categories.map((category, index) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              ref={(el) => {
                buttonRefs.current[category] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(category)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`relative z-10 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100 ${
                isActive
                  ? 'text-zinc-950 dark:text-zinc-50'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <span>{category}</span>
              {showCounts && (
                <span
                  className={`font-mono text-[11px] tabular-nums transition-colors duration-200 ${
                    isActive
                      ? 'text-zinc-500 dark:text-zinc-400'
                      : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                >
                  {counts[category]}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
