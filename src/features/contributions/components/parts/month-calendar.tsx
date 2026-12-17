"use client";

import { formatInTimeZone } from "date-fns-tz";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useQueryStates } from "nuqs";
import {
  addTransitionType,
  useActionState,
  useOptimistic,
  useTransition,
  type FormEvent,
} from "react";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { capture } from "@/lib/analytics";

import {
  changeContributionsMonthDocumentAction,
  changeContributionsMonthFormAction,
} from "@/features/contributions/contributions-actions";
import { getMonthStartInZone } from "@/features/contributions/lib/calendar-projection";
import {
  getCurrentContributionsYearMonth,
  stepContributionsMonthFormState,
  type ContributionsMonthFormState,
} from "@/features/contributions/lib/contributions-month";
import { CONTRIBUTIONS_TZ } from "@/lib/site/constants";
import { homeParsers, homeQueryStateOptions } from "@/lib/site/url-state";

function formDataFromSubmit(event: FormEvent<HTMLFormElement>) {
  const submitter = (event.nativeEvent as SubmitEvent).submitter;
  return new FormData(
    event.currentTarget,
    submitter instanceof HTMLElement ? submitter : null,
  );
}

export function ContributionsMonthCalendar({
  initialState,
  journeyStartAt,
}: {
  initialState: ContributionsMonthFormState;
  journeyStartAt: string;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [, setHomeState] = useQueryStates(homeParsers, {
    ...homeQueryStateOptions,
    history: "push",
    shallow: true,
    startTransition,
  });

  const [state, formAction, isPending] = useActionState(
    changeContributionsMonthFormAction,
    initialState,
  );
  const [optimisticState, setOptimisticState] = useOptimistic(
    state,
    (_current, next: ContributionsMonthFormState) => next,
  );

  function submitAction(formData: FormData) {
    const intent = formData.get("intent");
    if (intent === "prev" || intent === "next") {
      const next = stepContributionsMonthFormState(
        optimisticState,
        intent,
        journeyStartAt,
      );
      if (next) {
        capture("contributions_month_changed", {
          year: next.year,
          month: next.month,
          direction: intent,
        });
        addTransitionType(intent === "next" ? "nav-forward" : "nav-back");
        setOptimisticState({
          ...next,
          canGoPrev: optimisticState.canGoPrev,
          canGoNext: optimisticState.canGoNext,
        });
        const current = getCurrentContributionsYearMonth();
        const isCurrent =
          next.year === current.year && next.month === current.month;
        void setHomeState({
          contributionsMonth: isCurrent
            ? null
            : { year: next.year, month: next.month },
        }).then(() => {
          router.refresh();
        });
      }
    }
    formAction(formData);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitAction(formDataFromSubmit(event));
  }

  const { year, month, caption, canGoPrev, canGoNext } = optimisticState;
  const error =
    optimisticState.status === "error" ? optimisticState.error : null;
  const monthStart = getMonthStartInZone(year, month, CONTRIBUTIONS_TZ);
  const monthShort = formatInTimeZone(monthStart, CONTRIBUTIONS_TZ, "MMM");
  const yearLabel = formatInTimeZone(monthStart, CONTRIBUTIONS_TZ, "yyyy");
  const monthIso = `${year}-${String(month).padStart(2, "0")}`;

  return (
    <form
      action={changeContributionsMonthDocumentAction}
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
      <FieldError className="sr-only">{error}</FieldError>
    </form>
  );
}
