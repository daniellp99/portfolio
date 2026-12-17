import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { ContributionsMonthCalendarClient } from "@/features/contributions/components/parts/month-calendar-client";
import {
  buildContributionsMonthFormState,
  type ContributionsMonthFormState,
} from "@/features/contributions/lib/contributions-month";

function ContributionsMonthCalendarSkeleton() {
  return <Skeleton variant="pill" className="h-10 w-36" />;
}

export function ContributionsMonthCalendar({
  year,
  month,
  journeyStartAt,
}: {
  year: number;
  month: number;
  journeyStartAt: string;
}) {
  const initialState: ContributionsMonthFormState =
    buildContributionsMonthFormState(journeyStartAt, year, month);

  return (
    <Suspense fallback={<ContributionsMonthCalendarSkeleton />}>
      <ContributionsMonthCalendarClient
        initialState={initialState}
        journeyStartAt={journeyStartAt}
      />
    </Suspense>
  );
}
