import type { CSSProperties } from 'react';

/** Typed helper for passing CSS custom properties through `style`. */
export const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;
