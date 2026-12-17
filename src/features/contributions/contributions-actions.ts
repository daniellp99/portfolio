"use server";

import { updateTag } from "next/cache";

import {
  contributionsMonthCacheTag,
  isCurrentContributionsMonth,
} from "@/features/contributions/lib/contributions-month";
import { getOwnerData } from "@/features/owner/owner-queries";
import { CONTRIBUTIONS_TZ } from "@/lib/site/constants";

export async function refreshContributionsMonthCache({
  year,
  month,
}: {
  year: number;
  month: number;
}): Promise<void> {
  const owner = getOwnerData();
  const login = owner.githubUser.trim();
  if (!login) return;

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  ) {
    return;
  }

  if (isCurrentContributionsMonth(year, month, CONTRIBUTIONS_TZ)) {
    updateTag(contributionsMonthCacheTag(login, year, month, CONTRIBUTIONS_TZ));
  }
}
