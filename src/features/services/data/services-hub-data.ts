import type { ServiceCategory } from './services-data';

export type ServicesFilterTab = 'all' | ServiceCategory;

/**
 * "What would you like to protect?" matcher. Labels and goals live in the dictionary under
 * `services.hub.matcher[id]`, so only the id → service mapping is kept here.
 */
export const QUICK_MATCHER_OPTIONS = [
  { id: 'match-sun', slug: 'sun-control-window-film' },
  { id: 'match-surface', slug: 'surface-protection-film' },
  { id: 'match-frosted', slug: 'frosted-decorative-film' },
  { id: 'match-fabric', slug: 'fabric-nano-coating' },
  { id: 'match-walls', slug: 'wallpaper-wall-finishing' },
  { id: 'match-smart', slug: 'smart-film' },
  { id: 'match-safety', slug: 'safety-security-film' },
] as const;
