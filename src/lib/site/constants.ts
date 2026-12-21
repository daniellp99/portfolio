export type MapCenter = [number, number];

export const DEFAULT_CENTER: MapCenter = [20.89689, -76.26652];
export const DEFAULT_ZOOM = 4.49;

export const MAIN_GRID_LAYOUT_MODE = "main" as const;
export const IMAGE_GRID_LAYOUT_MODE = "image" as const;

export type GridLayoutMode =
  typeof MAIN_GRID_LAYOUT_MODE | typeof IMAGE_GRID_LAYOUT_MODE;

export const MAIN_GRID_TABPANEL_ID = "main-grid" as const;

export const CONTRIBUTIONS_TZ = "UTC" as const;
