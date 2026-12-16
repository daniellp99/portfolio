"use client";

import {
  LeafletContext,
  createLeafletContext,
  type LeafletContextInterface,
} from "@react-leaflet/core";
import { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useMap } from "react-leaflet";

import { DEFAULT_CENTER, DEFAULT_ZOOM } from "@/lib/site/constants";

type LeafletHost = HTMLDivElement & { _leaflet_id?: number };

function MapResizeSync() {
  const map = useMap();
  const syncView = useEffectEvent(() => {
    map.invalidateSize();
    map.panTo(DEFAULT_CENTER, { animate: false });
  });

  useEffect(() => {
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
  const [context, setContext] = useState<LeafletContextInterface | null>(null);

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
    setContext(createLeafletContext(map));

    return () => {
      try {
        map.remove();
      } catch {}
      setContext(null);
    };
  }, []);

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
