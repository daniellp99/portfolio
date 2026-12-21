import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function ContributionsGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 pt-2 md:pt-4 xl:gap-2",
        "group-has-data-[pending=true]/card:animate-pulse peer-has-data-[pending=true]/retry:animate-pulse motion-reduce:animate-none",
        className,
      )}
    >
      {children}
    </div>
  );
}
