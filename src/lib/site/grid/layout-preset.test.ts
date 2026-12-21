import { describe, expect, it } from "bun:test";

import { MAIN_GRID_LAYOUT_MODE } from "@/lib/site/constants";

import { generateLayouts, mainGridAllowedLayoutIds } from "./index";
import {
  decodeLayoutPreset,
  encodeLayoutPreset,
  isLayoutPresetCode,
  layoutPresetEqualsDefault,
} from "./layout-preset";
import { applyResizePolicyToLayouts } from "./resize-policy";

const PROJECT_SLUGS = ["dump-fun", "racial-survey"] as const;

describe("layout preset codec", () => {
  it("accepts versioned base62 codes only", () => {
    expect(isLayoutPresetCode("a0")).toBe(true);
    expect(isLayoutPresetCode("aZ9")).toBe(true);
    expect(isLayoutPresetCode("b0")).toBe(false);
    expect(isLayoutPresetCode("")).toBe(false);
    expect(isLayoutPresetCode('{"lg":[]}')).toBe(false);
  });

  it("round-trips generateLayouts through encode/decode", () => {
    const itemIds = mainGridAllowedLayoutIds(PROJECT_SLUGS);
    const defaults = applyResizePolicyToLayouts(
      generateLayouts("All", [...PROJECT_SLUGS]),
      MAIN_GRID_LAYOUT_MODE,
    );
    const encoded = encodeLayoutPreset(defaults, {
      mode: MAIN_GRID_LAYOUT_MODE,
      itemIds,
    });
    expect(encoded).not.toBeNull();
    expect(encoded!.startsWith("a")).toBe(true);
    expect(encoded!.length).toBeLessThanOrEqual(50);

    const decoded = decodeLayoutPreset(encoded!, {
      mode: MAIN_GRID_LAYOUT_MODE,
      itemIds,
      defaults,
    });
    expect(decoded).not.toBeNull();
    expect(
      layoutPresetEqualsDefault(decoded!, defaults, {
        mode: MAIN_GRID_LAYOUT_MODE,
        itemIds,
      }),
    ).toBe(true);
  });

  it("omits equality when maps size changes", () => {
    const itemIds = mainGridAllowedLayoutIds(PROJECT_SLUGS);
    const defaults = applyResizePolicyToLayouts(
      generateLayouts("About", [...PROJECT_SLUGS]),
      MAIN_GRID_LAYOUT_MODE,
    );
    const customized = applyResizePolicyToLayouts(
      {
        ...defaults,
        lg: defaults.lg!.map((item) =>
          item.i === "maps" ? { ...item, w: 2, h: item.h } : item,
        ),
        md: defaults.md!.map((item) =>
          item.i === "maps" ? { ...item, w: 2, h: item.h } : item,
        ),
      },
      MAIN_GRID_LAYOUT_MODE,
    );

    expect(
      layoutPresetEqualsDefault(customized, defaults, {
        mode: MAIN_GRID_LAYOUT_MODE,
        itemIds,
      }),
    ).toBe(false);

    const encoded = encodeLayoutPreset(customized, {
      mode: MAIN_GRID_LAYOUT_MODE,
      itemIds,
    });
    const decoded = decodeLayoutPreset(encoded!, {
      mode: MAIN_GRID_LAYOUT_MODE,
      itemIds,
      defaults,
    });
    const maps = decoded?.lg?.find((item) => item.i === "maps");
    expect(maps?.w).toBe(2);
  });
});
