import { describe, expect, it } from "bun:test";
import type { ResponsiveLayouts } from "react-grid-layout";

import {
  collapseAliasBreakpointsToLogical,
  normalizeLayouts,
  syncLayoutsForPersistence,
} from "./cookie";

describe("syncLayoutsForPersistence", () => {
  it("copies md drag into lg before save", () => {
    const layouts: ResponsiveLayouts = {
      lg: [{ i: "me", x: 0, y: 0, w: 1, h: 1 }],
      md: [{ i: "me", x: 0, y: 0, w: 1, h: 1 }],
      sm: [{ i: "me", x: 1, y: 1, w: 1, h: 1 }],
      xs: [{ i: "me", x: 2, y: 2, w: 1, h: 1 }],
      xxs: [{ i: "me", x: 2, y: 2, w: 1, h: 1 }],
    };
    const dragged = [{ i: "me", x: 3, y: 1, w: 1, h: 1 }];
    const synced = syncLayoutsForPersistence(dragged, "md", layouts);
    expect(synced.lg?.[0]?.x).toBe(3);
    expect(synced.md?.[0]?.x).toBe(3);
    const collapsed = collapseAliasBreakpointsToLogical(synced);
    expect(collapsed.lg?.[0]?.x).toBe(3);
  });

  it("copies xxs drag into xs before save", () => {
    const layouts: ResponsiveLayouts = {
      lg: [{ i: "me", x: 0, y: 0, w: 1, h: 1 }],
      md: [{ i: "me", x: 0, y: 0, w: 1, h: 1 }],
      sm: [{ i: "me", x: 1, y: 1, w: 1, h: 1 }],
      xs: [{ i: "me", x: 2, y: 2, w: 1, h: 1 }],
      xxs: [{ i: "me", x: 2, y: 2, w: 1, h: 1 }],
    };
    const dragged = [{ i: "me", x: 7, y: 3, w: 1, h: 1 }];
    const synced = syncLayoutsForPersistence(dragged, "xxs", layouts);
    expect(synced.xs?.[0]?.x).toBe(7);
    expect(synced.xxs?.[0]?.x).toBe(7);
    const collapsed = collapseAliasBreakpointsToLogical(synced);
    expect(collapsed.xs?.[0]?.x).toBe(7);
  });
});

describe("collapseAliasBreakpointsToLogical", () => {
  it("prefers lg over md and xs over xxs", () => {
    const layouts: ResponsiveLayouts = {
      lg: [{ i: "me", x: 0, y: 0, w: 1, h: 1 }],
      md: [{ i: "md-only", x: 0, y: 0, w: 1, h: 1 }],
      sm: [{ i: "sm", x: 1, y: 1, w: 1, h: 1 }],
      xs: [{ i: "xs", x: 2, y: 2, w: 1, h: 1 }],
      xxs: [{ i: "xxs-only", x: 0, y: 0, w: 1, h: 1 }],
    };
    const collapsed = collapseAliasBreakpointsToLogical(layouts);
    expect(collapsed.lg?.[0]?.i).toBe("me");
    expect(collapsed.sm?.[0]?.i).toBe("sm");
    expect(collapsed.xs?.[0]?.i).toBe("xs");
  });
});

describe("normalizeLayouts", () => {
  it("fills missing canonical keys from defaults", () => {
    const defaults: ResponsiveLayouts = {
      lg: [{ i: "d-lg", x: 0, y: 0, w: 1, h: 1 }],
      md: [{ i: "d-md", x: 0, y: 0, w: 1, h: 1 }],
      sm: [{ i: "d-sm", x: 0, y: 0, w: 1, h: 1 }],
      xs: [{ i: "d-xs", x: 0, y: 0, w: 1, h: 1 }],
      xxs: [{ i: "d-xxs", x: 0, y: 0, w: 1, h: 1 }],
    };
    const decoded: ResponsiveLayouts = {
      sm: [{ i: "user-sm", x: 2, y: 2, w: 1, h: 1 }],
      extra: [{ i: "x", x: 0, y: 0, w: 1, h: 1 }],
    };
    const out = normalizeLayouts(decoded, defaults);
    expect(out.extra).toBeUndefined();
    expect(out.sm?.[0]?.i).toBe("user-sm");
    expect(out.lg?.[0]?.i).toBe("d-lg");
    expect(out.xxs?.[0]?.i).toBe("d-xxs");
  });

  it("reuses expanded layouts without a second clone", () => {
    const defaults: ResponsiveLayouts = {
      lg: [{ i: "d-lg", x: 0, y: 0, w: 1, h: 1 }],
      md: [{ i: "d-md", x: 0, y: 0, w: 1, h: 1 }],
    };
    const expanded: ResponsiveLayouts = {
      lg: [{ i: "user-lg", x: 1, y: 1, w: 1, h: 1 }],
      md: [{ i: "user-lg", x: 1, y: 1, w: 1, h: 1 }],
    };
    const out = normalizeLayouts(expanded, defaults);
    expect(out.lg).toBe(expanded.lg);
    expect(out.md).toBe(expanded.md);
    expect(out.lg?.[0]?.i).toBe("user-lg");
  });
});
