'use client';

import { useEffect, useId, useRef, useState } from 'react';

export interface MermaidProps {
  readonly chart: string;
}

function isDarkDocument(): boolean {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
}

/**
 * Lazy Mermaid renderer: dynamically imports `mermaid` only when the diagram nears the viewport,
 * keeping Mermaid completely out of the first-load JS bundle. Re-renders on theme changes.
 */
export function Mermaid({ chart }: MermaidProps) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [dark, setDark] = useState(false);
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDark(isDarkDocument());
    if (typeof MutationObserver !== 'function') return;
    const observer = new MutationObserver(() => setDark(isDarkDocument()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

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
      { rootMargin: '250px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;

    async function renderDiagram(): Promise<void> {
      try {
        const mod = await import('mermaid');
        const mermaid = mod.default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          flowchart: { useMaxWidth: false },
          timeline: { useMaxWidth: false },
          theme: dark ? 'dark' : 'neutral',
          fontFamily: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        });
        const renderId = `mmd-${reactId}-${dark ? 'd' : 'l'}`;
        const result = await mermaid.render(renderId, chart);
        if (!cancelled) {
          setSvg(result.svg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Diagram failed to render.');
        }
      }
    }

    void renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [visible, dark, chart, reactId]);

  return (
    <figure
      ref={containerRef}
      className="not-prose my-6 overflow-x-auto rounded-lg border border-border bg-card p-4 text-card-foreground"
    >
      {svg ? (
        <div
          className="flex w-max min-w-full justify-center [&>svg]:h-auto [&>svg]:max-w-none"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: mermaid strict-mode SVG output
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : error ? (
        <pre className="overflow-x-auto rounded bg-muted p-3 text-xs text-muted-foreground">{chart}</pre>
      ) : (
        <div className="grid min-h-32 place-items-center text-xs text-muted-foreground">
          {visible ? 'Rendering diagram...' : 'Diagram loads as you scroll'}
        </div>
      )}
    </figure>
  );
}
