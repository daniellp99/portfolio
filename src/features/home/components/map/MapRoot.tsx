"use client";

import {
  LeafletContext,
  createLeafletContext,
  type LeafletContextInterface,
} from "@react-leaflet/core";
import { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMap } from "react-leaflet";

import { DEFAULT_CENTER, DEFAULT_ZOOM } from "@/lib/site/constants";

type LeafletHost = HTMLDivElement & { _leaflet_id?: number };

function MapResizeSync() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    let frame = 0;

    function syncView() {
      map.invalidateSize();
      map.panTo(DEFAULT_CENTER, { animate: false });
    }

    function scheduleSync() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(syncView);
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
  const [context, setContext] = useState<LeafletContextInterface | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);

  useEffect(() => {
    return () => {
      try {
        mapRef.current?.remove();
      } catch {}
      mapRef.current = null;
    };
  }, []);

  return (
    <div
      ref={(node) => {
        if (!node || mapRef.current) return;

        const host = node as LeafletHost;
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
        mapRef.current = map;
        map.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
        setContext(createLeafletContext(map));
      }}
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
