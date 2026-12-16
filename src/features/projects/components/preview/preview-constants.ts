export const PREVIEW_DEFAULT_SLUG = "dump-fun";

export const PREVIEW_OPTIONS = [
  {
    id: "a",
    href: "/dev/project-detail-preview/a",
    label: "Option A",
    summary: "Editorial media spine",
  },
  {
    id: "b",
    href: "/dev/project-detail-preview/b",
    label: "Option B",
    summary: "Product stage + sticky meta",
  },
  {
    id: "a-c",
    href: "/dev/project-detail-preview/a-c",
    label: "Option A+C",
    summary: "Editorial spine + soft project accent",
  },
] as const;

export type PreviewOptionId = (typeof PREVIEW_OPTIONS)[number]["id"];

export const PREVIEW_ACCENTS: Record<string, string> = {
  "dump-fun": "oklch(0.72 0.14 70)",
  "racial-survey": "oklch(0.55 0.08 300)",
  "taxprofin-client-portal": "oklch(0.42 0.06 250)",
};

export type ImageRoleMap = {
  heroIndex: number;
  pairIndexes: number[];
};

export const PREVIEW_IMAGE_ROLES: Record<string, ImageRoleMap> = {
  "dump-fun": {
    heroIndex: 0,
    pairIndexes: [4, 3, 1],
  },
  "racial-survey": {
    heroIndex: 0,
    pairIndexes: [1, 3, 2],
  },
  "taxprofin-client-portal": {
    heroIndex: 0,
    pairIndexes: [1, 3, 2],
  },
};
