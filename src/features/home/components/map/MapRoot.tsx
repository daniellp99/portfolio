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
import { useMap } from "react-leaflet";

import { DEFAULT_CENTER, DEFAULT_ZOOM } from "@/lib/site/constants";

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
    map.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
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
          {children}
        </LeafletContext>
      ) : null}
    </div>
  );
}
