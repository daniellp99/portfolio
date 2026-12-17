import {
  createParser,
  createSearchParamsCache,
  createSerializer,
  parseAsStringLiteral,
  type UrlKeys,
} from "nuqs/server";

import {
  contributionsMonthValueSchema,
  type ContributionsYearMonth,
} from "@/lib/schemas/contributions-month";
import { isLayoutPresetCode } from "@/lib/site/grid/layout-preset";
import { tabs, type TabsType } from "@/lib/site/tabs";

function serializeContributionsMonth({
  month,
  year,
}: ContributionsYearMonth): string {
  return `${String(month).padStart(2, "0")}-${year}`;
}

const parseAsContributionsMonth = createParser<ContributionsYearMonth>({
  parse(queryValue) {
    const parsed = contributionsMonthValueSchema.safeParse(queryValue);
    return parsed.success ? parsed.data : null;
  },
  serialize: serializeContributionsMonth,
  eq(a, b) {
    return a.year === b.year && a.month === b.month;
  },
});

const parseAsLayoutPreset = createParser<string>({
  parse(queryValue) {
    return isLayoutPresetCode(queryValue) ? queryValue : null;
  },
  serialize(value) {
    return value;
  },
});

export const homeParsers = {
  activeTab: parseAsStringLiteral(tabs).withDefault("All" satisfies TabsType),
  contributionsMonth: parseAsContributionsMonth,
  gridLayout: parseAsLayoutPreset,
};

const homeUrlKeys = {
  activeTab: "tab",
  contributionsMonth: "month",
  gridLayout: "layout",
} as const satisfies UrlKeys<typeof homeParsers>;

export const homeSearchParamsCache = createSearchParamsCache(homeParsers, {
  urlKeys: homeUrlKeys,
});

export const serializeHomeSearchParams = createSerializer(homeParsers, {
  urlKeys: homeUrlKeys,
  clearOnDefault: true,
});

export const projectParsers = {
  gridLayout: parseAsLayoutPreset,
};

const projectUrlKeys = {
  gridLayout: "layout",
} as const satisfies UrlKeys<typeof projectParsers>;

export const projectSearchParamsCache = createSearchParamsCache(
  projectParsers,
  {
    urlKeys: projectUrlKeys,
  },
);

export const homeQueryStateOptions = {
  urlKeys: homeUrlKeys,
  scroll: false as const,
  clearOnDefault: true as const,
};

export const projectQueryStateOptions = {
  urlKeys: projectUrlKeys,
  scroll: false as const,
  clearOnDefault: true as const,
};

export type PageSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;
