import type { Locale } from './config';

/**
 * Translation overlay for a data object: every string may be replaced, arrays are matched by
 * index, and anything omitted falls back to the English source. Non-text fields (slugs, images,
 * colours) are simply never listed in an overlay.
 */
export type Overlay<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly (Overlay<U> | undefined)[]
    : T extends object
      ? { [K in keyof T]?: Overlay<T[K]> }
      : never;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Deep-merges a translation overlay onto its English source (arrays merge by index). */
export function applyOverlay<T>(base: T, overlay: Overlay<T> | undefined): T {
  if (overlay === undefined || overlay === null) return base;
  if (typeof base === 'string') return (typeof overlay === 'string' ? overlay : base) as T;
  if (Array.isArray(base)) {
    const list = overlay as readonly unknown[];
    return base.map((item, i) => applyOverlay(item, list[i] as never)) as T;
  }
  if (isPlainObject(base) && isPlainObject(overlay)) {
    const src = base as Record<string, unknown>;
    const patch = overlay as Record<string, unknown>;
    const out: Record<string, unknown> = { ...src };
    for (const key of Object.keys(patch)) {
      out[key] = key in src ? applyOverlay(src[key], patch[key] as never) : patch[key];
    }
    return out as T;
  }
  return base;
}

/**
 * Builds a memoised per-locale view of a data set.
 * `const getServices = localized(ALL_SERVICES_EN, { ar: (list) => list.map(...) })`.
 */
export function localized<T>(source: T, translate: Partial<Record<Locale, (source: T) => T>>) {
  const cache = new Map<Locale, T>();
  return (locale: Locale): T => {
    const hit = cache.get(locale);
    if (hit) return hit;
    const value = translate[locale]?.(source) ?? source;
    cache.set(locale, value);
    return value;
  };
}

/** Applies a keyed overlay map to a list: `overlayList(services, AR, (s) => s.slug)`. */
export function overlayList<T>(
  list: readonly T[],
  overlays: Partial<Record<string, Overlay<T>>>,
  keyOf: (item: T) => string
): T[] {
  return list.map((item) => applyOverlay(item, overlays[keyOf(item)]));
}
