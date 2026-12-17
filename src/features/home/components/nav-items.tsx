import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { NavItemsClient } from "@/features/home/components/nav-items-client";

export function NavItemsSkeleton() {
  return <Skeleton variant="pill" className="h-12 w-68.25" />;
}

export function NavItems() {
  return (
    <Suspense fallback={<NavItemsSkeleton />}>
      <NavItemsClient />
    </Suspense>
  );
}
