import "server-only";

import type { Route } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { inferParserType } from "nuqs/server";

import {
  homeParsers,
  serializeHomeSearchParams,
} from "@/lib/site/url-state";

type HomeSearchParamUpdates = Partial<inferParserType<typeof homeParsers>>;

async function getHomeSearchParamsRedirectBase(): Promise<string> {
  const headerList = await headers();
  const referer = headerList.get("referer");
  if (!referer) return "/";

  try {
    const url = new URL(referer);
    if (url.pathname !== "/") return "/";
    return `${url.pathname}${url.search}`;
  } catch {
    return "/";
  }
}

async function isDocumentFormActionRequest(): Promise<boolean> {
  const headerList = await headers();
  return headerList.get("sec-fetch-dest") === "document";
}

async function redirectWithHomeSearchParams(
  updates: HomeSearchParamUpdates,
): Promise<never> {
  const base = await getHomeSearchParamsRedirectBase();
  redirect(serializeHomeSearchParams(base, updates) as Route);
}

export async function redirectHomeSearchParamsForDocumentPost(
  updates: HomeSearchParamUpdates,
): Promise<void> {
  if (!(await isDocumentFormActionRequest())) return;
  await redirectWithHomeSearchParams(updates);
}
