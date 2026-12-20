import { describe, expect, test } from "bun:test";
import { verticalCompactor } from "react-grid-layout/core";

import { tabs } from "@/lib/site/tabs";

import {
  GRID_RESPONSIVE_STATIC_PROPS,
  LOGICAL_LAYOUT_BREAKPOINT_KEYS,
  MAIN_GRID_PROJECT_SLOT_COUNT,
} from "./config";
import { BASE_ITEM_ORDER, generateLayouts } from "./defaults";

const PROJECT_KEYS = [
  "dump-fun",
  "racial-survey",
  "taxprofin-client-portal",
] as const;

function itemsOverlap(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number },
): boolean {
  return (
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  );
}

describe("generateLayouts", () => {
  test("keeps every base card and up to three projects on each tab", () => {
    for (const tab of tabs) {
      const layouts = generateLayouts(tab, [...PROJECT_KEYS]);
      for (const bp of LOGICAL_LAYOUT_BREAKPOINT_KEYS) {
        const ids = new Set(layouts[bp].map((item) => item.i));
        for (const id of BASE_ITEM_ORDER) {
          expect(ids.has(id)).toBe(true);
        }
        for (const slug of PROJECT_KEYS.slice(
          0,
          MAIN_GRID_PROJECT_SLOT_COUNT,
        )) {
          expect(ids.has(slug)).toBe(true);
        }
      }
    }
  });

  test("packs default tab layouts without overlaps or out-of-bounds cells", () => {
    for (const tab of tabs) {
      const layouts = generateLayouts(tab, [...PROJECT_KEYS]);
      for (const bp of LOGICAL_LAYOUT_BREAKPOINT_KEYS) {
        const cols = GRID_RESPONSIVE_STATIC_PROPS.cols[bp];
        const layout = layouts[bp];
        for (const item of layout) {
          expect(item.x).toBeGreaterThanOrEqual(0);
          expect(item.y).toBeGreaterThanOrEqual(0);
          expect(item.w).toBeGreaterThan(0);
          expect(item.h).toBeGreaterThan(0);
          expect(item.x + item.w).toBeLessThanOrEqual(cols);
        }
        for (let i = 0; i < layout.length; i++) {
          for (let j = i + 1; j < layout.length; j++) {
            expect(itemsOverlap(layout[i]!, layout[j]!)).toBe(false);
          }
        }
      }
    }
  });

  test("stays overlap-free after vertical compaction", () => {
    for (const tab of tabs) {
      const layouts = generateLayouts(tab, [...PROJECT_KEYS]);
      for (const bp of LOGICAL_LAYOUT_BREAKPOINT_KEYS) {
        const cols = GRID_RESPONSIVE_STATIC_PROPS.cols[bp];
        const compacted = verticalCompactor.compact(layouts[bp], cols);
        for (let i = 0; i < compacted.length; i++) {
          for (let j = i + 1; j < compacted.length; j++) {
            expect(itemsOverlap(compacted[i]!, compacted[j]!)).toBe(false);
          }
        }
      }
    }
  });
});
