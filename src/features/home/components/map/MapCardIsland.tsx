"use client";

import AvatarMarker from "@/components/avatar-marker/AvatarMarker";

import MapRoot from "@/features/home/components/map/MapRoot";
import { useMapVisibility } from "@/features/home/components/map/map-visibility";
import MapTiles from "@/features/home/components/map/MapTiles";
import MapZoomControls from "@/features/home/components/map/MapZoomControls";
import { AVATAR_MARKER_ROOT_ID } from "@/lib/site/avatar-marker";

export default function MapCardIsland({ tooltip }: { tooltip: string }) {
  const visible = useMapVisibility();

  if (!visible) {
    return null;
  }

  return (
    <MapRoot>
      <MapTiles />
      <MapZoomControls />
      <AvatarMarker markerRootId={AVATAR_MARKER_ROOT_ID} tooltip={tooltip} />
    </MapRoot>
  );
}
