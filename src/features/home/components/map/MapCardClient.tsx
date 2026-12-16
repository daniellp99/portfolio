"use client";

import dynamic from "next/dynamic";
import { catchError } from "next/error";
import { startTransition, useEffect, useEffectEvent, useState } from "react";

import { MapCardSkeleton } from "@/features/home/components/map/MapCardSkeleton";
import { MapRenderGate } from "@/features/home/components/map/MapRenderGate";
import { useMapVisibility } from "@/features/home/components/map/map-visibility";

const MapCardIsland = dynamic(() => import("./MapCardIsland"), {
  ssr: false,
  loading() {
    return <MapCardSkeleton />;
  },
});

const MapCardErrorBoundary = catchError(function MapCardErrorFallback() {
  return <MapCardSkeleton />;
});

function MapIslandLoader({ tooltip }: { tooltip: string }) {
  const visible = useMapVisibility();
  const [shouldLoad, setShouldLoad] = useState(false);

  const openIsland = useEffectEvent(() => {
    startTransition(() => {
      setShouldLoad(true);
    });
  });

  useEffect(() => {
    if (shouldLoad) return;

    let frameId: number | undefined;
    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    if (visible) {
      frameId = requestAnimationFrame(() => {
        openIsland();
      });
    } else if (typeof requestIdleCallback === "function") {
      idleId = requestIdleCallback(() => {
        openIsland();
      }, { timeout: 4000 });
    } else {
      timeoutId = setTimeout(() => {
        openIsland();
      }, 1500);
    }

    return () => {
      if (frameId !== undefined) {
        cancelAnimationFrame(frameId);
      }
      if (idleId !== undefined && typeof cancelIdleCallback === "function") {
        cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
    };
  }, [visible, shouldLoad]);

  if (!shouldLoad) {
    return <MapCardSkeleton />;
  }

  return <MapCardIsland tooltip={tooltip} />;
}

export function MapCardClient({ tooltip }: { tooltip: string }) {
  return (
    <MapCardErrorBoundary>
      <MapRenderGate>
        <MapIslandLoader tooltip={tooltip} />
      </MapRenderGate>
    </MapCardErrorBoundary>
  );
}
