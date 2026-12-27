/** One card per row on phones, two on tablets, three on desktops. Shared by the list and its loading view. */
export const CATALOG_GRID = "grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3";

/** Cards to draw while the course list loads: as many as the last full list had, or one desktop row. */
export const DEFAULT_SKELETON_CARDS = 3;
export const MAX_SKELETON_CARDS = 6;

export const skeletonCount = (lastCount: number | undefined) =>
  lastCount === undefined || !Number.isFinite(lastCount)
    ? DEFAULT_SKELETON_CARDS
    : Math.min(MAX_SKELETON_CARDS, Math.max(1, Math.floor(lastCount)));
