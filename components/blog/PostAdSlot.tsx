'use client';

import { AdSlot } from '@chirag127/ads';

interface PostAdSlotProps {
  /** Frontmatter `sensitive: true` disables ads on this page. */
  readonly sensitive: boolean;
  /** Never render ads on AI-generated output. */
  readonly isAiOutput?: boolean;
}

export function PostAdSlot({ sensitive, isAiOutput = false }: PostAdSlotProps) {
  if (sensitive || isAiOutput) return null;
  const slot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_INPAGE ?? '';
  if (!slot) return null;
  return <AdSlot slot={slot} />;
}
