let latestRenderActive = true;

export function getMapRenderActiveSnapshot(): boolean {
  return latestRenderActive;
}

export function setMapRenderActiveSnapshot(active: boolean) {
  latestRenderActive = active;
}
