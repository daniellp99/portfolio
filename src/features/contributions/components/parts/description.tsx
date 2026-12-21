"use client";

import { formatInTimeZone } from "date-fns-tz";
import { useDeferredValue, type ReactNode } from "react";

import { getMonthStartInZone } from "@/features/contributions/lib/calendar-projection";
import { CONTRIBUTIONS_TZ } from "@/lib/site/constants";
import { cn } from "@/lib/utils";

export function ContributionsDescription({
  year,
  month,
  children,
}: {
  year: number;
  month: number;
  children: ReactNode;
}) {
  const deferredYear = useDeferredValue(year);
  const deferredMonth = useDeferredValue(month);
  const isStale = deferredYear !== year || deferredMonth !== month;
  const monthStart = getMonthStartInZone(
    deferredYear,
    deferredMonth,
    CONTRIBUTIONS_TZ,
  );

  return (
    <span
      className={cn(
        "group-has-data-[pending=true]/card:animate-pulse peer-has-data-[pending=true]/retry:animate-pulse motion-reduce:animate-none",
        isStale && "animate-pulse motion-reduce:animate-none",
      )}
      data-pending={isStale || undefined}
    >
      {children} contributions in{" "}
      <span className="hidden xl:inline">
        {formatInTimeZone(monthStart, CONTRIBUTIONS_TZ, "MMMM yyyy")}
      </span>
      <span className="inline xl:hidden">
        {formatInTimeZone(monthStart, CONTRIBUTIONS_TZ, "MMM")}
      </span>
    </span>
  );
}
