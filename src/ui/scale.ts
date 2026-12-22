import type { CSSProperties } from 'react';

/** Utilitário de escala: dimensões em px multiplicadas por --k. */
export const k = (px: number): string => `calc(var(--k, 1) * ${px}px)`;
export const kStyle = (props: Record<string, number>): CSSProperties =>
  Object.fromEntries(Object.entries(props).map(([key, v]) => [key, k(v)]));
