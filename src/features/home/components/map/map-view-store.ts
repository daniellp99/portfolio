import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  type MapCenter,
} from "@/lib/site/constants";

export type MapViewSnapshot = {
  center: MapCenter;
  zoom: number;
};

let snapshot: MapViewSnapshot = {
  center: DEFAULT_CENTER,
  zoom: DEFAULT_ZOOM,
};

const listeners = new Set<() => void>();

export function getMapViewSnapshot(): MapViewSnapshot {
  return snapshot;
}

export function setMapViewSnapshot(next: MapViewSnapshot) {
  if (
    snapshot.zoom === next.zoom &&
    snapshot.center[0] === next.center[0] &&
    snapshot.center[1] === next.center[1]
  ) {
    return;
  }
  snapshot = {
    center: [next.center[0], next.center[1]],
    zoom: next.zoom,
  };
  listeners.forEach((listener) => {
    listener();
  });
}

export function subscribeMapView(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
  };
}
