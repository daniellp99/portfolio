"use client";

import { useLeafletContext } from "@react-leaflet/core";
import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";
import type { Map as LeafletMap } from "leaflet";
import { setWorkerUrl, type StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useTheme } from "next-themes";
import {
  startTransition,
  useDeferredValue,
  useState,
  type TransitionEvent,
} from "react";
import { createPortal } from "react-dom";

import { pauseMapLibreMap } from "@/features/home/components/map/map-libre";
import { getMapRenderActiveSnapshot } from "@/features/home/components/map/map-render-active";

const OPENFREEMAP_STYLES = {
  light: "https://tiles.openfreemap.org/styles/positron",
  dark: "https://tiles.openfreemap.org/styles/dark",
} as const;

type ThemeMode = keyof typeof OPENFREEMAP_STYLES;

const MAPLIBRE_WORKER_URL = "/maplibre/maplibre-gl-worker.mjs";

type MapLibreStyleLayerProps = {
  styleUrl: string;
  active: boolean;
  onFadeSettled?: () => void;
};

const styleCache = new Map<string, Promise<StyleSpecification>>();

function loadOpenFreeMapStyle(styleUrl: string) {
  let pending = styleCache.get(styleUrl);
  if (!pending) {
    pending = fetch(styleUrl)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`OpenFreeMap style failed (${res.status})`);
        }
        return res.text();
      })
      .then(
        (raw) =>
          JSON.parse(
            raw.replaceAll('"circle-11"', '"circle_11"'),
          ) as StyleSpecification,
      );
    styleCache.set(styleUrl, pending);
  }
  return pending;
}

function attachMapLibreLayer(
  host: HTMLDivElement,
  map: LeafletMap,
  styleUrl: string,
) {
  setWorkerUrl(MAPLIBRE_WORKER_URL);

  let cancelled = false;
  let detach: (() => void) | undefined;

  void loadOpenFreeMapStyle(styleUrl).then((style) => {
    if (cancelled || !host.isConnected || !map.getContainer().isConnected) {
      return;
    }

    const layer = maplibreGL({
      style,
      attributionControl: false,
    });
    map.addLayer(layer);

    if (!getMapRenderActiveSnapshot()) {
      try {
        pauseMapLibreMap(layer.getMaplibreMap());
      } catch {}
    }

    const mlContainer = layer.getContainer();
    if (mlContainer.parentNode !== host) {
      host.appendChild(mlContainer);
    }

    const observer = new MutationObserver(() => {
      host.style.width = mlContainer.style.width;
      host.style.height = mlContainer.style.height;
      const nextTransform = mlContainer.style.transform;
      if (
        nextTransform &&
        nextTransform !== "translate3d(0px, 0px, 0px)" &&
        nextTransform !== "translate3d(0, 0, 0)"
      ) {
        host.style.transform = nextTransform;
      }
      observer.disconnect();
      mlContainer.style.transform = "translate3d(0px, 0px, 0px)";
      observer.observe(mlContainer, {
        attributes: true,
        attributeFilter: ["style"],
      });
    });

    host.style.width = mlContainer.style.width;
    host.style.height = mlContainer.style.height;
    host.style.transform = mlContainer.style.transform;
    mlContainer.style.transform = "translate3d(0px, 0px, 0px)";
    observer.observe(mlContainer, {
      attributes: true,
      attributeFilter: ["style"],
    });

    detach = () => {
      observer.disconnect();
      try {
        const pane = map.getPane("tilePane");
        if (
          pane &&
          mlContainer.parentNode &&
          mlContainer.parentNode !== pane
        ) {
          pane.appendChild(mlContainer);
        }
        if (map.hasLayer(layer)) {
          map.removeLayer(layer);
        }
      } catch {}
    };
  });

  return () => {
    cancelled = true;
    detach?.();
  };
}

function MapLibreStyleLayer({
  styleUrl,
  active,
  onFadeSettled,
}: MapLibreStyleLayerProps) {
  const context = useLeafletContext();
  const map = context.map;
  const tilePane = map.getPane("tilePane") ?? null;

  if (!tilePane) {
    return null;
  }

  return createPortal(
    <div
      ref={(host) => {
        if (!host) return;
        return attachMapLibreLayer(host, map, styleUrl);
      }}
      onTransitionEnd={(event: TransitionEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget) return;
        if (event.propertyName !== "opacity") return;
        if (active) return;
        startTransition(() => {
          onFadeSettled?.();
        });
      }}
      className="map-tiles-fade-host pointer-events-none absolute top-0 left-0"
      data-active={active ? "true" : "false"}
      aria-hidden={!active}
    />,
    tilePane,
  );
}

function settleOutgoingLayers(prev: ThemeMode[]): ThemeMode[] {
  if (prev.length < 2) return prev;
  return [prev[prev.length - 1]!];
}

export default function MapTiles() {
  const { resolvedTheme } = useTheme();
  const theme = useDeferredValue(
    resolvedTheme === "dark" ? "dark" : "light",
  ) satisfies ThemeMode;

  const [layers, setLayers] = useState<ThemeMode[]>([theme]);
  const current = layers[layers.length - 1] ?? theme;

  if (theme !== current) {
    setLayers([current, theme]);
  }

  return (
    <>
      {layers.map((mode) => (
        <MapLibreStyleLayer
          key={mode}
          styleUrl={OPENFREEMAP_STYLES[mode]}
          active={mode === theme}
          onFadeSettled={
            mode !== theme
              ? () => {
                  setLayers(settleOutgoingLayers);
                }
              : undefined
          }
        />
      ))}
    </>
  );
}
