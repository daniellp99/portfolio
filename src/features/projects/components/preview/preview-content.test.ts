import { describe, expect, test } from "bun:test";

import {
  featureLead,
  parsePreviewContent,
  resolvePreviewSlug,
  splitPreviewImages,
} from "./preview-content";

describe("parsePreviewContent", () => {
  test("splits About MDX and Features bullets", () => {
    const source = `## **About:**

Shipped a thing.

## **Features:**

- First feature with detail.
- Second feature.
`;

    const parsed = parsePreviewContent(source);
    expect(parsed.aboutMdx).not.toContain("About");
    expect(parsed.aboutMdx).toContain("Shipped a thing");
    expect(parsed.features).toEqual([
      "First feature with detail.",
      "Second feature.",
    ]);
  });
});

describe("featureLead", () => {
  test("splits on colon lead", () => {
    expect(featureLead("Hardened access: email + password")).toEqual({
      title: "Hardened access",
      body: "email + password",
    });
  });
});

describe("resolvePreviewSlug", () => {
  test("defaults and accepts known slugs", () => {
    expect(resolvePreviewSlug(undefined)).toBe("dump-fun");
    expect(resolvePreviewSlug("taxprofin-client-portal")).toBe(
      "taxprofin-client-portal",
    );
    expect(resolvePreviewSlug("unknown")).toBe("dump-fun");
  });
});

describe("splitPreviewImages", () => {
  test("assigns hero, pairs, and remainder without overlap", () => {
    const images = [0, 1, 2, 3, 4].map((n) => ({
      alt: `img-${n}`,
      width: 1,
      height: 1,
      src: `images/${n}.webp`,
    }));

    const { hero, pairs, remainder } = splitPreviewImages("dump-fun", images);
    expect(hero.src).toBe("images/0.webp");
    expect(pairs.map((image) => image.src)).toEqual([
      "images/4.webp",
      "images/3.webp",
      "images/1.webp",
    ]);
    expect(remainder.map((image) => image.src)).toEqual(["images/2.webp"]);
  });
});
