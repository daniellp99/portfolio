"use client";

import { useQueryStates, type Options } from "nuqs";

import { homeParsers, homeQueryStateOptions } from "@/lib/site/url-state";

type UseHomeQueryStateOptions = Pick<Options, "history" | "startTransition">;

export function useHomeQueryState(options?: UseHomeQueryStateOptions) {
  return useQueryStates(homeParsers, {
    ...homeQueryStateOptions,
    shallow: true,
    ...options,
  });
}
