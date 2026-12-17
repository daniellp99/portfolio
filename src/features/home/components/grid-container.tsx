"use client";

import {
  ReactNode,
  Suspense,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ResponsiveLayouts } from "react-grid-layout";

import GridResponsive, {
  type GridPersistOptions,
} from "@/features/home/components/grid-responsive";
import type { GridLayoutMode } from "@/lib/site/constants";
import { gridSectionInitialWidth } from "@/lib/site/grid";

function subscribeNoop() {
  return () => {};
}

function readViewportGridWidth(): number {
  return gridSectionInitialWidth(window.innerWidth);
}

function GridContainerLayout({
  children,
  layouts,
  mode,
  initialWidth,
  persistOptions,
  interactive,
}: {
  children: ReactNode;
  layouts: ResponsiveLayouts;
  mode: GridLayoutMode;
  initialWidth: number;
  persistOptions: GridPersistOptions;
  interactive: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(initialWidth);

  useLayoutEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const update = () => {
      const next = Math.round(node.getBoundingClientRect().width);
      if (next > 0) {
        setWidth((prev) => (prev === next ? prev : next));
      }
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const grid = (
    <GridResponsive
      layouts={layouts}
      mode={mode}
      width={width}
      interactive={interactive}
      persistOptions={persistOptions}
    >
      {children}
    </GridResponsive>
  );

  return (
    <div ref={containerRef} className="relative w-full max-w-full">
      {interactive ? (
        <Suspense
          fallback={
            <GridResponsive
              layouts={layouts}
              mode={mode}
              width={width}
              interactive={false}
              persistOptions={persistOptions}
            >
              {null}
            </GridResponsive>
          }
        >
          {grid}
        </Suspense>
      ) : (
        grid
      )}
    </div>
  );
}

export function GridContainer({
  children,
  layouts,
  mode,
  ssrInitialWidth,
  persistOptions,
  interactive = true,
}: {
  children: ReactNode;
  layouts: ResponsiveLayouts;
  mode: GridLayoutMode;
  ssrInitialWidth: number;
  persistOptions: GridPersistOptions;
  interactive?: boolean;
}) {
  const initialWidth = useSyncExternalStore(
    subscribeNoop,
    readViewportGridWidth,
    () => ssrInitialWidth,
  );

  return (
    <GridContainerLayout
      key={initialWidth}
      layouts={layouts}
      mode={mode}
      initialWidth={initialWidth}
      persistOptions={persistOptions}
      interactive={interactive}
    >
      {children}
    </GridContainerLayout>
  );
}
