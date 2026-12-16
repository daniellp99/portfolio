import type { Images } from "@/lib/content/display";
import type { ProjectDetails } from "@/lib/content/schemas";

import {
  PREVIEW_DEFAULT_SLUG,
  PREVIEW_IMAGE_ROLES,
  type ImageRoleMap,
} from "./preview-constants";

export type ParsedPreviewContent = {
  aboutMdx: string;
  features: string[];
};

const FEATURES_HEADING =
  /^##\s+\*?\*?Features:?\*?\*?\s*$/im;
const ABOUT_HEADING = /^##\s+\*?\*?About:?\*?\*?\s*$/im;

export function parsePreviewContent(source: string): ParsedPreviewContent {
  const featuresMatch = source.match(FEATURES_HEADING);
  const aboutMatch = source.match(ABOUT_HEADING);

  if (!featuresMatch || featuresMatch.index === undefined) {
    return { aboutMdx: source.trim(), features: [] };
  }

  const aboutEnd = featuresMatch.index;
  const aboutStart = aboutMatch
    ? aboutMatch.index! + aboutMatch[0].length
    : 0;
  const aboutBlock = source.slice(aboutStart, aboutEnd).trim();
  const featuresBlock = source.slice(aboutEnd + featuresMatch[0].length);

  const features = featuresBlock
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("- "))
    .map((line) => line.slice(2).trim())
    .filter(Boolean);

  return { aboutMdx: aboutBlock, features };
}

export function resolvePreviewSlug(raw: string | undefined): string {
  if (!raw) return PREVIEW_DEFAULT_SLUG;
  const trimmed = raw.trim();
  if (trimmed in PREVIEW_IMAGE_ROLES) return trimmed;
  return PREVIEW_DEFAULT_SLUG;
}

function getImageRoleMap(slug: string): ImageRoleMap {
  return (
    PREVIEW_IMAGE_ROLES[slug] ?? {
      heroIndex: 0,
      pairIndexes: [1, 2, 3],
    }
  );
}

export function splitPreviewImages(slug: string, images: Images) {
  const roles = getImageRoleMap(slug);
  const hero = images[roles.heroIndex] ?? images[0];
  const used = new Set<number>([roles.heroIndex]);

  const pairs: Images = [];
  for (const index of roles.pairIndexes) {
    if (images[index] && !used.has(index)) {
      pairs.push(images[index]);
      used.add(index);
    }
  }

  const remainder = images.filter((_, index) => !used.has(index));

  return { hero, pairs, remainder };
}

export function featureLead(feature: string): { title: string; body: string } {
  const colon = feature.indexOf(":");
  if (colon > 0 && colon < 48) {
    return {
      title: feature.slice(0, colon).trim(),
      body: feature.slice(colon + 1).trim(),
    };
  }

  const comma = feature.indexOf(",");
  if (comma > 12 && comma < 56) {
    return {
      title: feature.slice(0, comma).trim(),
      body: feature.slice(comma + 1).trim(),
    };
  }

  const words = feature.split(/\s+/);
  if (words.length <= 8) {
    return { title: feature, body: "" };
  }

  return {
    title: words.slice(0, 6).join(" "),
    body: words.slice(6).join(" "),
  };
}

export type PreviewProject = ProjectDetails;

export function projectImageSrc(src: string) {
  return src.startsWith("/") ? src : `/${src}`;
}
