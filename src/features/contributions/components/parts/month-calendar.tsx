"use client";

import { formatInTimeZone } from "date-fns-tz";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useQueryStates } from "nuqs";
import {
  addTransitionType,
  startTransition,
  useOptimistic,
  type FormEvent,
} from "react";

import { Button } from "@/components/ui/button";
import { capture } from "@/lib/analytics";

import {
  changeContributionsMonthFormAction,
  refreshContributionsMonthCache,
} from "@/features/contributions/contributions-actions";
import { getMonthStartInZone } from "@/features/contributions/lib/calendar-projection";
import {
  buildContributionsMonthFormState,
  getCurrentContributionsYearMonth,
  stepContributionsMonthFormState,
  type ContributionsMonthFormState,
} from "@/features/contributions/lib/contributions-month";
import { contributionsMonthIntentSchema } from "@/lib/schemas/contributions-month";
import { CONTRIBUTIONS_TZ } from "@/lib/site/constants";
import { homeParsers, homeQueryStateOptions } from "@/lib/site/url-state";

export function ContributionsMonthCalendar({
  initialState,
  journeyStartAt,
}: {
  initialState: ContributionsMonthFormState;
  journeyStartAt: string;
}) {
  const [{ contributionsMonth }, setHomeState] = useQueryStates(homeParsers, {
    ...homeQueryStateOptions,
    history: "push",
    shallow: false,
  });

  const baseline =
    contributionsMonth !== null
      ? buildContributionsMonthFormState(
          journeyStartAt,
          contributionsMonth.year,
          contributionsMonth.month,
        )
      : initialState;

  const [optimisticState, setOptimisticState] = useOptimistic(baseline);
  const isPending =
    optimisticState.year !== baseline.year ||
    optimisticState.month !== baseline.month;

  function commitMonth(
    next: ContributionsMonthFormState,
    intent: "prev" | "next",
  ) {
    capture("contributions_month_changed", {
      year: next.year,
      month: next.month,
      direction: intent,
    });

    const current = getCurrentContributionsYearMonth();
    const isCurrent =
      next.year === current.year && next.month === current.month;

    startTransition(() => {
      setOptimisticState(next);
      addTransitionType(intent === "next" ? "nav-forward" : "nav-back");
      void setHomeState({
        contributionsMonth: isCurrent
          ? null
          : { year: next.year, month: next.month },
      }).then(() => {
        void refreshContributionsMonthCache({
          year: next.year,
          month: next.month,
        });
      });
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const intentValue =
      submitter instanceof HTMLButtonElement ? submitter.value : null;
    const parsed = contributionsMonthIntentSchema.safeParse(intentValue);
    if (!parsed.success) return;

    const next = stepContributionsMonthFormState(
      optimisticState,
      parsed.data,
      journeyStartAt,
    );
    if (!next) return;
    commitMonth(next, parsed.data);
  }

  const { year, month, caption, canGoPrev, canGoNext } = optimisticState;
  const monthStart = getMonthStartInZone(year, month, CONTRIBUTIONS_TZ);
  const monthShort = formatInTimeZone(monthStart, CONTRIBUTIONS_TZ, "MMM");
  const yearLabel = formatInTimeZone(monthStart, CONTRIBUTIONS_TZ, "yyyy");
  const monthIso = `${year}-${String(month).padStart(2, "0")}`;

  return (
    <form
      action={changeContributionsMonthFormAction}
      onSubmit={handleSubmit}
      aria-label="Change contributions month"
      aria-busy={isPending || undefined}
      data-pending={isPending || undefined}
      className="cancelDrag group/calendar flex h-10 items-center rounded-full bg-input px-1"
    >
      <input type="hidden" name="year" value={year} />
      <input type="hidden" name="month" value={month} />
      <Button
        type="submit"
        name="intent"
        value="prev"
        variant="ghost"
        size="icon"
        disabled={!canGoPrev}
        aria-label="Go to the previous month"
      >
        <ChevronLeftIcon className="size-5" aria-hidden="true" />
      </Button>
      <div role="status" aria-live="polite" aria-atomic="true">
        <span className="sr-only">{caption}</span>
        <time
          dateTime={monthIso}
          aria-hidden="true"
          className="hidden text-sm leading-4 font-medium whitespace-nowrap select-none xl:inline"
        >
          {caption}
        </time>
        <time
          dateTime={monthIso}
          aria-hidden="true"
          className="flex flex-col items-center justify-center leading-none select-none xl:hidden"
        >
          <span className="text-sm font-medium">{monthShort}</span>
          <span className="text-xs font-medium tabular-nums">
            {yearLabel}
          </span>
        </time>
      </div>
      <Button
        type="submit"
        name="intent"
        value="next"
        variant="ghost"
        size="icon"
        disabled={!canGoNext}
        aria-label="Go to the next month"
      >
        <ChevronRightIcon className="size-5" aria-hidden="true" />
      </Button>
    </form>
  );
}
