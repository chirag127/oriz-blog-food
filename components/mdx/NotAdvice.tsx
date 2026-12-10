import { Scale, Stethoscope } from 'lucide-react';
import type { ReactNode } from 'react';

export interface NotAdviceProps {
  readonly kind?: 'health' | 'legal' | string;
  readonly children?: ReactNode;
}

export function NotAdvice({ kind = 'health', children }: NotAdviceProps) {
  const isLegal = kind === 'legal';
  const Icon = isLegal ? Scale : Stethoscope;
  const heading = isLegal
    ? 'General consumer information, not legal advice'
    : 'General information, not medical advice';

  return (
    <aside
      role="note"
      aria-label={heading}
      className="not-prose my-6 rounded-lg border border-border bg-muted/60 p-4 text-sm leading-relaxed text-foreground"
    >
      <div className="mb-1.5 flex items-center gap-2 font-semibold">
        <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span>{heading}</span>
      </div>
      <div className="text-muted-foreground [&>p]:m-0">{children}</div>
    </aside>
  );
}
