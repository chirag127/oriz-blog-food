import { Info, Lightbulb, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

export interface CalloutProps {
  readonly type?: 'tip' | 'warn' | 'info' | string;
  readonly title?: string;
  readonly children?: ReactNode;
}

const STYLES: Record<string, { border: string; bg: string; label: string }> = {
  tip: {
    border: 'border-emerald-600/40 dark:border-emerald-400/40',
    bg: 'bg-emerald-50/70 dark:bg-emerald-950/30',
    label: 'Tip',
  },
  warn: {
    border: 'border-amber-600/50 dark:border-amber-400/40',
    bg: 'bg-amber-50/75 dark:bg-amber-950/30',
    label: 'Important',
  },
  info: {
    border: 'border-border',
    bg: 'bg-muted/60',
    label: 'Note',
  },
};

export function Callout({ type = 'info', title, children }: CalloutProps) {
  const key = type === 'tip' || type === 'warn' ? type : 'info';
  const style = STYLES[key] ?? STYLES.info;
  const Icon = key === 'tip' ? Lightbulb : key === 'warn' ? TriangleAlert : Info;

  return (
    <aside
      role="note"
      className={`not-prose my-6 rounded-lg border-l-4 border ${style?.border ?? ''} ${style?.bg ?? ''} p-4 text-sm leading-relaxed text-foreground`}
    >
      <div className="mb-1.5 flex items-center gap-2 font-semibold">
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        <span>{title ?? style?.label}</span>
      </div>
      <div className="space-y-2 [&>p]:m-0">{children}</div>
    </aside>
  );
}
