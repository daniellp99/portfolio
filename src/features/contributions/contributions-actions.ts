"use server";

import { updateTag } from "next/cache";

import {
  contributionsMonthCacheTag,
  contributionsMonthFormError,
  getCurrentContributionsYearMonth,
  isCurrentContributionsMonth,
  stepContributionsMonthFormState,
  type ContributionsMonthFormState,
} from "@/features/contributions/lib/contributions-month";
import { getOwnerData } from "@/features/owner/owner-queries";
import { contributionsMonthIntentSchema } from "@/lib/schemas/contributions-month";
import { CONTRIBUTIONS_TZ } from "@/lib/site/constants";
import { redirectHomeSearchParamsForDocumentPost } from "@/lib/site/home-search-params-redirect";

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
  prevState: ContributionsMonthFormState,
  formData: FormData,
): Promise<ContributionsMonthFormState> {
  const intent = contributionsMonthIntentSchema.safeParse(
    formData.get("intent"),
  );
  if (!intent.success) {
    return contributionsMonthFormError(
      prevState,
      "Choose a valid month direction.",
    );
  }

  const nextState = stepContributionsMonthFormState(
    prevState,
    intent.data,
    getOwnerData().journeyStartAt,
  );
  if (!nextState) {
    return contributionsMonthFormError(
      prevState,
      "That month is outside the available range.",
    );
  }

  await refreshContributionsMonthCache({
    year: nextState.year,
    month: nextState.month,
  });

  const current = getCurrentContributionsYearMonth();
  const isCurrent =
    nextState.year === current.year && nextState.month === current.month;

  await redirectHomeSearchParamsForDocumentPost({
    contributionsMonth: isCurrent
      ? null
      : { year: nextState.year, month: nextState.month },
  });

  return nextState;
}
