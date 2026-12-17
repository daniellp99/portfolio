import type { Map as LeafletMap, MaplibreGL } from "leaflet";
import type { Map as MapLibreMap } from "maplibre-gl";

export function getMapLibreMap(map: LeafletMap): MapLibreMap | null {
  let glMap: MapLibreMap | null = null;
  map.eachLayer((layer) => {
    if (glMap) return;
    const candidate = layer as MaplibreGL;
    if (typeof candidate.getMaplibreMap === "function") {
      glMap = candidate.getMaplibreMap();
    }
  });
  return glMap;
}

function forEachMapLibreMap(
  map: LeafletMap,
  visit: (glMap: MapLibreMap) => void,
) {
  map.eachLayer((layer) => {
    const candidate = layer as MaplibreGL;
    if (typeof candidate.getMaplibreMap !== "function") return;
    try {
      visit(candidate.getMaplibreMap());
    } catch {}
  });
}

export function pauseMapLibreMap(glMap: MapLibreMap) {
  glMap.stop();
  const managers = glMap.style?.tileManagers;
  if (!managers) return;
  for (const manager of Object.values(managers)) {
    manager.pause();
  }
}

function resumeMapLibreMap(glMap: MapLibreMap) {
  const managers = glMap.style?.tileManagers;
  if (managers) {
    for (const manager of Object.values(managers)) {
      manager.resume();
    }
  }
  glMap.resize();
  glMap.triggerRepaint();
}

export function pauseMapLibreMaps(map: LeafletMap) {
  forEachMapLibreMap(map, pauseMapLibreMap);
}

export function resumeMapLibreMaps(map: LeafletMap) {
  forEachMapLibreMap(map, resumeMapLibreMap);
  map.invalidateSize({ animate: false });
}
