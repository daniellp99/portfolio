"use server";

import { updateTag } from "next/cache";

import {
  buildContributionsMonthFormState,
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

function contributionsMonthRedirectUpdates(nextState: {
  year: number;
  month: number;
}) {
  const current = getCurrentContributionsYearMonth();
  const isCurrent =
    nextState.year === current.year && nextState.month === current.month;
  return {
    contributionsMonth: isCurrent
      ? null
      : { year: nextState.year, month: nextState.month },
  };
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

  const year = Number(formData.get("year"));
  const month = Number(formData.get("month"));
  const journeyStartAt = getOwnerData().journeyStartAt;
  const baseState =
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    month >= 1 &&
    month <= 12
      ? buildContributionsMonthFormState(journeyStartAt, year, month)
      : prevState;

  const nextState = stepContributionsMonthFormState(
    baseState,
    intent.data,
    journeyStartAt,
  );
  if (!nextState) {
    return contributionsMonthFormError(
      baseState,
      "That month is outside the available range.",
    );
  }

  await refreshContributionsMonthCache({
    year: nextState.year,
    month: nextState.month,
  });

  return nextState;
}

export async function changeContributionsMonthDocumentAction(
  formData: FormData,
): Promise<never> {
  const intent = contributionsMonthIntentSchema.safeParse(
    formData.get("intent"),
  );
  const year = Number(formData.get("year"));
  const month = Number(formData.get("month"));
  const journeyStartAt = getOwnerData().journeyStartAt;

  if (
    !intent.success ||
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  ) {
    return redirectWithHomeSearchParams({});
  }

  const prevState = buildContributionsMonthFormState(
    journeyStartAt,
    year,
    month,
  );
  const nextState = stepContributionsMonthFormState(
    prevState,
    intent.data,
    journeyStartAt,
  );
  if (!nextState) {
    return redirectWithHomeSearchParams({
      contributionsMonth: { year, month },
    });
  }

  await refreshContributionsMonthCache({
    year: nextState.year,
    month: nextState.month,
  });

  return redirectWithHomeSearchParams(
    contributionsMonthRedirectUpdates(nextState),
  );
}
