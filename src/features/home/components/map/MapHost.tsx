"use client";

import dynamic from "next/dynamic";
import { catchError } from "next/error";
import { use } from "react";
import { browser } from "react-dom";

import { MapCardSkeleton } from "@/features/home/components/map/MapCardSkeleton";
import { MapRenderGate } from "@/features/home/components/map/MapRenderGate";

const MapCardIsland = dynamic(() => import("./MapCardIsland"), {
  ssr: false,
  loading: () => <MapCardSkeleton />,
});

const MapCardErrorBoundary = catchError(function MapCardErrorFallback() {
  return <MapCardSkeleton />;
});

export function MapHost({ tooltip }: { tooltip: string }) {
  use(browser("Map host mounts Leaflet and MapLibre in the browser."));

  return (
    <MapCardErrorBoundary>
      <MapRenderGate>
        <MapCardIsland tooltip={tooltip} />
      </MapRenderGate>
    </MapCardErrorBoundary>
  );
}
