"use client";

import {
  LeafletContext,
  createLeafletContext,
  type LeafletContextInterface,
} from "@react-leaflet/core";
import { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useMap, useMapEvents } from "react-leaflet";

import { useMapVisibility } from "@/features/home/components/map/map-visibility";
import {
  pauseMapLibreMaps,
  resumeMapLibreMaps,
} from "@/features/home/components/map/map-libre";
import {
  getMapViewSnapshot,
  setMapViewSnapshot,
} from "@/features/home/components/map/map-view-store";
import { DEFAULT_CENTER } from "@/lib/site/constants";

type LeafletHost = HTMLDivElement & { _leaflet_id?: number };

type MapContextStore = {
  subscribe: (onStoreChange: () => void) => () => void;
  getSnapshot: () => LeafletContextInterface | null;
  set: (next: LeafletContextInterface | null) => void;
};

function createMapContextStore(): MapContextStore {
  let context: LeafletContextInterface | null = null;
  const listeners = new Set<() => void>();

  return {
    subscribe(onStoreChange) {
      listeners.add(onStoreChange);
      return () => {
        listeners.delete(onStoreChange);
      };
    },
    getSnapshot() {
      return context;
    },
    set(next) {
      context = next;
      listeners.forEach((listener) => {
        listener();
      });
    },
  };
}

function MapResizeSync() {
  const map = useMap();
  const syncView = useEffectEvent(() => {
    map.invalidateSize();
    map.panTo(DEFAULT_CENTER, { animate: false });
  });

  useLayoutEffect(() => {
    const container = map.getContainer();
    let frame = 0;

    function scheduleSync() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        syncView();
      });
    }

    const observer = new ResizeObserver(scheduleSync);
    observer.observe(container);
    scheduleSync();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [map]);

  return null;
}

function MapViewSync() {
  const map = useMap();

  useMapEvents({
    zoomend() {
      const center = map.getCenter();
      setMapViewSnapshot({
        center: [center.lat, center.lng],
        zoom: map.getZoom(),
      });
    },
    moveend() {
      const center = map.getCenter();
      setMapViewSnapshot({
        center: [center.lat, center.lng],
        zoom: map.getZoom(),
      });
    },
  });

  return null;
}

function MapPauseSync() {
  const map = useMap();
  const renderActive = useMapVisibility();

  const syncPause = useEffectEvent((active: boolean) => {
    if (active) {
      resumeMapLibreMaps(map);
      map.panTo(DEFAULT_CENTER, { animate: false });
      return;
    }
    pauseMapLibreMaps(map);
  });

  useLayoutEffect(() => {
    syncPause(renderActive);
  }, [map, renderActive]);

  return null;
}

export default function MapRoot({ children }: { children: ReactNode }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [store] = useState(createMapContextStore);

  const context = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => null,
  );

  useLayoutEffect(() => {
    const host = hostRef.current as LeafletHost | null;
    if (!host) return;

    delete host._leaflet_id;

    const map = new LeafletMap(host, {
      attributionControl: false,
      zoomControl: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      dragging: false,
      zoomAnimation: false,
      minZoom: 1,
      zoomSnap: 0.01,
      maxZoom: 16,
    });
    const view = getMapViewSnapshot();
    map.setView(view.center, view.zoom);
    store.set(createLeafletContext(map));

    return () => {
      try {
        map.remove();
      } catch {}
      store.set(null);
    };
  }, [store]);

  return (
    <div
      ref={hostRef}
      className="isolate grid size-full [grid-template-areas:'map']"
    >
      {context ? (
        <LeafletContext value={context}>
          <MapResizeSync />
          <MapViewSync />
          <MapPauseSync />
          {children}
        </LeafletContext>
      ) : null}
    </div>
  );
}
