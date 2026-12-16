"use client";

import dynamic from "next/dynamic";
import { catchError } from "next/error";
import { Suspense } from "react";

import { MapCardSkeleton } from "@/features/home/components/map/MapCardSkeleton";
import { MapRenderGate } from "@/features/home/components/map/MapRenderGate";

const MapCardIsland = dynamic(() => import("./MapCardIsland"), {
  ssr: false,
});

const MapCardErrorBoundary = catchError(function MapCardErrorFallback() {
  return <MapCardSkeleton />;
});

export function MapCardClient({ tooltip }: { tooltip: string }) {
  return (
    <MapCardErrorBoundary>
      <MapRenderGate>
        <Suspense fallback={<MapCardSkeleton />}>
          <MapCardIsland tooltip={tooltip} />
        </Suspense>
      </MapRenderGate>
    </MapCardErrorBoundary>
  );
}
