import { describe, expect, test } from "bun:test";

import {
  AVATAR_MARKER_ICON_ANCHOR,
  AVATAR_MARKER_SIZE,
  getAvatarMarkerDivIconOptions,
} from "@/lib/site/avatar-marker";

describe("avatar marker icon geometry", () => {
  test("iconAnchor tips the teardrop at DEFAULT_CENTER (not the box mid)", () => {
    const tipY = Math.round(
      AVATAR_MARKER_SIZE / 2 + AVATAR_MARKER_SIZE / Math.SQRT2,
    );

    expect(AVATAR_MARKER_SIZE).toBe(44);
    expect(AVATAR_MARKER_ICON_ANCHOR).toEqual([AVATAR_MARKER_SIZE / 2, tipY]);
    expect(getAvatarMarkerDivIconOptions().iconAnchor).toEqual(
      AVATAR_MARKER_ICON_ANCHOR,
    );
  });
});
