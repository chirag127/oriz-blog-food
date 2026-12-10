'use client';

import { lazy, Suspense, useEffect, useRef, useState } from 'react';

export interface ChartAxis {
  readonly field: string;
  readonly label?: string;
}

export interface ChartSeries {
  readonly name: string;
  readonly field: string;
}

export interface ChartSpec {
  readonly type: 'bar' | 'line' | string;
  readonly title: string;
  readonly x: ChartAxis;
  readonly y: ChartAxis;
  readonly series?: readonly ChartSeries[];
  readonly data: readonly Record<string, string | number>[];
  readonly note?: string;
}

export interface ChartProps {
  readonly spec: ChartSpec;
}

const LazyChartView = lazy(() => import('./ChartView'));

/**
 * Lazy Recharts wrapper: loads the chart chunk only when scrolled near the viewport, so Recharts
 * stays out of the first-load JS budget. Includes an accessible table view for screen readers,
 * low-vision users and CVD relief.
 */
export function Chart({ spec }: ChartProps) {
  const containerRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [showTable, setShowTable] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || visible) return;
    if (typeof IntersectionObserver !== 'function') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  const series =
    spec.series && spec.series.length > 0
      ? spec.series
      : [{ name: spec.y.label || spec.y.field, field: spec.y.field }];

  return (
    <figure
      ref={containerRef}
      className="not-prose my-6 rounded-lg border border-border bg-card p-4 text-card-foreground"
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <figcaption className="text-sm font-semibold text-foreground">{spec.title}</figcaption>
          {spec.y.label && <p className="mt-0.5 text-xs text-muted-foreground">{spec.y.label}</p>}
        </div>
        <button
          type="button"
          onClick={() => setShowTable((prev) => !prev)}
          aria-pressed={showTable}
          className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {showTable ? 'Show chart' : 'Show data table'}
        </button>
      </div>

      {showTable ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="py-2 pr-4 font-semibold">{spec.x.label ?? spec.x.field}</th>
                {series.map((item) => (
                  <th key={item.field} className="py-2 pr-4 text-right font-semibold tabular-nums">
                    {item.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {spec.data.map((row) => (
                <tr key={JSON.stringify(row)} className="border-b border-border/60">
                  <td className="py-2 pr-4 font-medium text-foreground">{String(row[spec.x.field] ?? '')}</td>
                  {series.map((item) => (
                    <td key={item.field} className="py-2 pr-4 text-right tabular-nums text-foreground">
                      {String(row[item.field] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : visible ? (
        <Suspense
          fallback={
            <div className="grid h-72 w-full place-items-center rounded-md bg-muted/40 text-xs text-muted-foreground">
              Loading chart...
            </div>
          }
        >
          <LazyChartView spec={spec} />
        </Suspense>
      ) : (
        <div className="grid h-72 w-full place-items-center rounded-md bg-muted/30 text-xs text-muted-foreground">
          Chart loads as you scroll
        </div>
      )}

      {spec.note && <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{spec.note}</p>}
    </figure>
  );
}
