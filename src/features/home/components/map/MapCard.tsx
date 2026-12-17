import { Suspense } from "react";

import { MapCardSkeleton } from "@/features/home/components/map/MapCardSkeleton";
import { MapHost } from "@/features/home/components/map/MapHost";

export function MapCard({ tooltip }: { tooltip: string }) {
  return (
    <div className="size-full" data-map-card="" role="region" aria-label="Map">
      <Suspense fallback={<MapCardSkeleton />}>
        <MapHost tooltip={tooltip} />
      </Suspense>
    </div>
  );
}
