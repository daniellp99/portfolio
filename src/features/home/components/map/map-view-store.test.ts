import { afterEach, describe, expect, it } from "bun:test";

import { DEFAULT_CENTER, DEFAULT_ZOOM } from "@/lib/site/constants";

import {
  getMapViewSnapshot,
  setMapViewSnapshot,
  subscribeMapView,
} from "./map-view-store";

afterEach(() => {
  setMapViewSnapshot({
    center: DEFAULT_CENTER,
    zoom: DEFAULT_ZOOM,
  });
});

describe("map-view-store", () => {
  it("starts at default center and zoom", () => {
    expect(getMapViewSnapshot()).toEqual({
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
    });
  });

  it("updates snapshot and notifies subscribers", () => {
    let calls = 0;
    const unsubscribe = subscribeMapView(() => {
      calls += 1;
    });

    setMapViewSnapshot({ center: [21, -76], zoom: 6.49 });
    expect(getMapViewSnapshot()).toEqual({
      center: [21, -76],
      zoom: 6.49,
    });
    expect(calls).toBe(1);

    setMapViewSnapshot({ center: [21, -76], zoom: 6.49 });
    expect(calls).toBe(1);

    unsubscribe();
    setMapViewSnapshot({ center: DEFAULT_CENTER, zoom: 5.49 });
    expect(calls).toBe(1);
  });
});
