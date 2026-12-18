import "server-only";

import type { ResponsiveLayouts } from "react-grid-layout";

import type { Images, ProjectSlugs } from "@/lib/content/display";
import {
  IMAGE_GRID_LAYOUT_MODE,
  MAIN_GRID_LAYOUT_MODE,
  type GridLayoutMode,
} from "@/lib/site/constants";
import {
  applyResizePolicyToLayouts,
  decodeLayoutPreset,
  generateImageLayouts,
  generateLayouts,
  imageSrcsFromImages,
  mainGridAllowedLayoutIds,
  normalizeLayouts,
} from "@/lib/site/grid";
import type { TabsType } from "@/lib/site/tabs";

type GetMainLayoutsParams = {
  mode: typeof MAIN_GRID_LAYOUT_MODE;
  activeTab: TabsType;
  projectSlugs: ProjectSlugs;
  layoutPreset: string | null;
  images?: never;
};

type GetImageLayoutsParams = {
  mode: typeof IMAGE_GRID_LAYOUT_MODE;
  images: Images;
  layoutPreset: string | null;
  activeTab?: never;
  projectSlugs?: never;
};

export type GetLayoutsParams = GetMainLayoutsParams | GetImageLayoutsParams;

export function getLayouts(params: GetLayoutsParams): ResponsiveLayouts {
  let defaultLayouts: ResponsiveLayouts = {};
  let itemIds: readonly string[] = [];
  const mode: GridLayoutMode = params.mode;

  switch (params.mode) {
    case MAIN_GRID_LAYOUT_MODE: {
      defaultLayouts = generateLayouts(params.activeTab, params.projectSlugs);
      itemIds = mainGridAllowedLayoutIds(params.projectSlugs);
      break;
    }
    case IMAGE_GRID_LAYOUT_MODE: {
      defaultLayouts = generateImageLayouts(params.images);
      itemIds = imageSrcsFromImages(params.images);
      break;
    }
  }

  if (params.layoutPreset) {
    const decoded = decodeLayoutPreset(params.layoutPreset, {
      mode,
      itemIds,
      defaults: defaultLayouts,
    });
    if (decoded !== null) {
      return applyResizePolicyToLayouts(
        normalizeLayouts(decoded, defaultLayouts),
        mode,
      );
    }
  }

  return applyResizePolicyToLayouts(defaultLayouts, mode);
}
