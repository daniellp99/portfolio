import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import NavItemsClient from "@/components/NavItems";

function NavItemsClientFallback() {
  return <Skeleton variant="pill" className="h-12 w-68.25" />;
}

export function NavItems() {
  return (
    <Suspense fallback={<NavItemsClientFallback />}>
      <NavItemsClient />
    </Suspense>
  );
}
