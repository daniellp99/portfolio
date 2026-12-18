export type MapCenter = [number, number];

export const DEFAULT_CENTER: MapCenter = [20.89689, -76.26652];
export const DEFAULT_ZOOM = 4.49;

export const MAIN_GRID_LAYOUT_MODE = "main" as const;
export const IMAGE_GRID_LAYOUT_MODE = "image" as const;

export type GridLayoutMode =
  | typeof MAIN_GRID_LAYOUT_MODE
  | typeof IMAGE_GRID_LAYOUT_MODE;

export const MAIN_GRID_TABPANEL_ID = "main-grid" as const;

export const CONTRIBUTIONS_TZ = "UTC" as const;

export const CONTRIBUTIONS_HEATMAP_PEER_PENDING_CLASS =
  "motion-reduce:animate-none group-has-data-[pending=true]/card:animate-pulse peer-has-data-[pending=true]/retry:animate-pulse" as const;

export const CONTRIBUTIONS_PENDING_PULSE_CLASS =
  "motion-reduce:animate-none animate-pulse" as const;
