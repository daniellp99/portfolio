"use server";

import { updateTag } from "next/cache";

import {
  buildContributionsMonthFormState,
  contributionsMonthCacheTag,
  getCurrentContributionsYearMonth,
  isCurrentContributionsMonth,
  stepContributionsMonthFormState,
} from "@/features/contributions/lib/contributions-month";
import { getOwnerData } from "@/features/owner/owner-queries";
import { contributionsMonthIntentSchema } from "@/lib/schemas/contributions-month";
import { CONTRIBUTIONS_TZ } from "@/lib/site/constants";
import { redirectWithHomeSearchParams } from "@/lib/site/home-search-params-redirect";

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

export async function changeContributionsMonthFormAction(
  formData: FormData,
): Promise<void> {
  const intent = contributionsMonthIntentSchema.safeParse(
    formData.get("intent"),
  );
  if (!intent.success) {
    return redirectWithHomeSearchParams({});
  }

  const year = Number(formData.get("year"));
  const month = Number(formData.get("month"));
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  ) {
    return redirectWithHomeSearchParams({});
  }

  const owner = getOwnerData();
  const currentState = buildContributionsMonthFormState(
    owner.journeyStartAt,
    year,
    month,
  );
  const nextState = stepContributionsMonthFormState(
    currentState,
    intent.data,
    owner.journeyStartAt,
  );
  if (!nextState) {
    return redirectWithHomeSearchParams({});
  }

  await refreshContributionsMonthCache({
    year: nextState.year,
    month: nextState.month,
  });

  const current = getCurrentContributionsYearMonth();
  const isCurrent =
    nextState.year === current.year && nextState.month === current.month;

  return redirectWithHomeSearchParams({
    contributionsMonth: isCurrent
      ? null
      : { year: nextState.year, month: nextState.month },
  });
}
