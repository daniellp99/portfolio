import type { Layout, LayoutItem, ResponsiveLayouts } from "react-grid-layout";

import {
  CANONICAL_LAYOUT_BREAKPOINT_KEYS,
  LOGICAL_LAYOUT_BREAKPOINT_KEYS,
  MAIN_GRID_PROJECT_SLOT_COUNT,
  type LogicalLayoutBreakpoint,
} from "./config";
import { BASE_ITEM_ORDER } from "./defaults";

const LOGICAL_KEY_COUNT = LOGICAL_LAYOUT_BREAKPOINT_KEYS.length;
const CANONICAL_KEY_COUNT = CANONICAL_LAYOUT_BREAKPOINT_KEYS.length;

function cloneLayoutItem(item: LayoutItem): LayoutItem {
  const out: LayoutItem = {
    i: item.i,
    x: item.x,
    y: item.y,
    w: item.w,
    h: item.h,
  };
  if (item.minW !== undefined) out.minW = item.minW;
  if (item.maxW !== undefined) out.maxW = item.maxW;
  if (item.minH !== undefined) out.minH = item.minH;
  if (item.maxH !== undefined) out.maxH = item.maxH;
  if (item.isResizable !== undefined) out.isResizable = item.isResizable;
  if (item.resizeHandles !== undefined) {
    out.resizeHandles = [...item.resizeHandles];
  }
  return out;
}

function cloneLayout(layout: Layout): Layout {
  const len = layout.length;
  const out: LayoutItem[] = new Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = cloneLayoutItem(layout[i]!);
  }
  return out;
}

function logicalLayoutSource(
  layouts: ResponsiveLayouts,
  key: LogicalLayoutBreakpoint,
): Layout | undefined {
  if (key === "lg") return layouts.lg ?? layouts.md;
  if (key === "sm") return layouts.sm;
  return layouts.xs ?? layouts.xxs;
}

function shouldSkipBreakpointSync(
  key: string,
  currentBreakpoint: string,
): boolean {
  if (key === currentBreakpoint) return true;
  if (currentBreakpoint === "lg" || currentBreakpoint === "md") {
    return key === "lg" || key === "md";
  }
  if (currentBreakpoint === "xs" || currentBreakpoint === "xxs") {
    return key === "xs" || key === "xxs";
  }
  return false;
}

export function mainGridAllowedLayoutIds(
  projectSlugs: readonly string[],
): readonly string[] {
  const projectCount = Math.min(
    projectSlugs.length,
    MAIN_GRID_PROJECT_SLOT_COUNT,
  );
  const out = new Array<string>(BASE_ITEM_ORDER.length + projectCount);
  for (let i = 0; i < BASE_ITEM_ORDER.length; i++) {
    out[i] = BASE_ITEM_ORDER[i]!;
  }
  for (let i = 0; i < projectCount; i++) {
    out[BASE_ITEM_ORDER.length + i] = projectSlugs[i]!;
  }
  return out;
}

export function imageSrcsFromImages<T extends { src: string }>(
  images: readonly T[],
): string[] {
  const len = images.length;
  const out = new Array<string>(len);
  for (let i = 0; i < len; i++) {
    out[i] = images[i]!.src;
  }
  return out;
}

export function mergeCanonicalBreakpoints(
  base: ResponsiveLayouts,
  patch: ResponsiveLayouts,
): ResponsiveLayouts {
  const next: ResponsiveLayouts = { ...base };
  for (let i = 0; i < CANONICAL_LAYOUT_BREAKPOINT_KEYS.length; i++) {
    const key = CANONICAL_LAYOUT_BREAKPOINT_KEYS[i]!;
    const value = patch[key];
    if (value !== undefined) next[key] = value;
  }
  return next;
}

export function collapseAliasBreakpointsToLogical(layouts: ResponsiveLayouts): {
  lg?: Layout;
  sm?: Layout;
  xs?: Layout;
} {
  const out: { lg?: Layout; sm?: Layout; xs?: Layout } = {};
  for (let i = 0; i < LOGICAL_KEY_COUNT; i++) {
    const key = LOGICAL_LAYOUT_BREAKPOINT_KEYS[i]!;
    const layout = logicalLayoutSource(layouts, key);
    if (layout !== undefined) out[key] = layout;
  }
  return out;
}

export function syncLayoutsForPersistence(
  currentLayout: Layout,
  currentBreakpoint: string,
  layouts: ResponsiveLayouts,
): ResponsiveLayouts {
  const canonical = cloneLayout(currentLayout);
  const merged: ResponsiveLayouts = {};

  for (let i = 0; i < CANONICAL_KEY_COUNT; i++) {
    const key = CANONICAL_LAYOUT_BREAKPOINT_KEYS[i]!;
    if (shouldSkipBreakpointSync(key, currentBreakpoint)) continue;
    const value = layouts[key];
    if (value !== undefined) merged[key] = value;
  }

  merged[currentBreakpoint] = canonical;
  if (currentBreakpoint === "lg" || currentBreakpoint === "md") {
    merged.lg = canonical;
    merged.md = canonical;
  } else if (currentBreakpoint === "xs" || currentBreakpoint === "xxs") {
    merged.xs = canonical;
    merged.xxs = canonical;
  }

  return merged;
}

export function normalizeLayouts(
  decoded: ResponsiveLayouts,
  defaults: ResponsiveLayouts,
): ResponsiveLayouts {
  const out: ResponsiveLayouts = {};
  for (let i = 0; i < CANONICAL_LAYOUT_BREAKPOINT_KEYS.length; i++) {
    const key = CANONICAL_LAYOUT_BREAKPOINT_KEYS[i]!;
    const fromDecoded = decoded[key];
    if (fromDecoded !== undefined) {
      out[key] = fromDecoded;
      continue;
    }
    const fallback = defaults[key];
    if (fallback !== undefined) {
      out[key] = cloneLayout(fallback);
    }
  }
  return out;
}
