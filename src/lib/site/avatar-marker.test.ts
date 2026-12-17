import { describe, expect, test } from "bun:test";

import { getAvatarMarkerDivIconOptions } from "@/lib/site/avatar-marker";

describe("avatar marker icon geometry", () => {
  test("iconAnchor tips the teardrop at the geographic point (not the box mid)", () => {
    const size = 44;
    const tipY = Math.round(size / 2 + size / Math.SQRT2);
    const options = getAvatarMarkerDivIconOptions();

    expect(options.iconSize).toEqual([size, size]);
    expect(options.iconAnchor).toEqual([size / 2, tipY]);
  });
});
