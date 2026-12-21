"use client";

import { useQueryStates } from "nuqs";
import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  getBreakpointFromWidth,
  Layout,
  Responsive,
  type ResponsiveLayouts,
} from "react-grid-layout";

import { useHomeQueryState } from "@/hooks/use-home-query-state";
import { capture } from "@/lib/analytics";
import {
  IMAGE_GRID_LAYOUT_MODE,
  MAIN_GRID_LAYOUT_MODE,
  type GridLayoutMode,
} from "@/lib/site/constants";
import {
  applyResizePolicyToLayout,
  applyResizePolicyToLayouts,
  decodeLayoutPreset,
  encodeLayoutPreset,
  generateLayouts,
  GRID_RESPONSIVE_STATIC_PROPS,
  layoutPresetEqualsDefault,
  mergeCanonicalBreakpoints,
  normalizeLayouts,
  rowHeightForContainerWidth,
  syncLayoutsForPersistence,
} from "@/lib/site/grid";
import type { TabsType } from "@/lib/site/tabs";
import { projectParsers, projectQueryStateOptions } from "@/lib/site/url-state";
export type GridPersistOptions = {
  itemIds: readonly string[];
  mode: GridLayoutMode;
  activeTab?: TabsType;
  projectSlugs?: readonly string[];
};

function StaticGridResponsive({
  children,
  layouts,
  mode,
  width,
}: {
  children: ReactNode;
  layouts: ResponsiveLayouts;
  mode: GridLayoutMode;
  width: number;
}) {
  const policyLayouts = applyResizePolicyToLayouts(layouts, mode);
  const rowHeight = rowHeightForContainerWidth(width);

  return (
    <Responsive
      dragConfig={{ enabled: false, cancel: ".cancelDrag" }}
      resizeConfig={{ enabled: false }}
      width={width}
      layouts={policyLayouts}
      {...GRID_RESPONSIVE_STATIC_PROPS}
      rowHeight={rowHeight}
    >
      {children}
    </Responsive>
  );
}

function usePersistedLayouts({
  mode,
  ssrLayouts,
  persistOptions,
}: {
  mode: GridLayoutMode;
  ssrLayouts: ResponsiveLayouts;
  persistOptions: GridPersistOptions;
}): {
  layouts: ResponsiveLayouts;
  preset: string | null;
  activeTab: TabsType;
  writePreset: (synced: ResponsiveLayouts) => string | null;
} {
  const isMain = mode === MAIN_GRID_LAYOUT_MODE;
  const [homeState, setHomeState] = useHomeQueryState({
    history: "replace",
  });
  const [projectState, setProjectState] = useQueryStates(projectParsers, {
    ...projectQueryStateOptions,
    history: "replace",
    shallow: true,
  });

  const activeTab = (homeState.activeTab ??
    persistOptions.activeTab ??
    "All") as TabsType;
  const preset =
    (isMain ? homeState.gridLayout : projectState.gridLayout) ?? null;
  const projectSlugs = persistOptions.projectSlugs;

  let resolved = ssrLayouts;
  if (isMain && projectSlugs) {
    const defaults = generateLayouts(activeTab, [...projectSlugs]);
    if (preset) {
      const decoded = decodeLayoutPreset(preset, {
        mode: MAIN_GRID_LAYOUT_MODE,
        itemIds: persistOptions.itemIds,
        defaults,
      });
      resolved = decoded
        ? applyResizePolicyToLayouts(
            normalizeLayouts(decoded, defaults),
            MAIN_GRID_LAYOUT_MODE,
          )
        : applyResizePolicyToLayouts(defaults, MAIN_GRID_LAYOUT_MODE);
    } else {
      resolved = applyResizePolicyToLayouts(defaults, MAIN_GRID_LAYOUT_MODE);
    }
  } else if (!isMain && preset) {
    const decoded = decodeLayoutPreset(preset, {
      mode: IMAGE_GRID_LAYOUT_MODE,
      itemIds: persistOptions.itemIds,
      defaults: ssrLayouts,
    });
    if (decoded) {
      resolved = applyResizePolicyToLayouts(
        normalizeLayouts(decoded, ssrLayouts),
        IMAGE_GRID_LAYOUT_MODE,
      );
    }
  }

  const writePreset = (synced: ResponsiveLayouts) => {
    const defaults =
      isMain && projectSlugs
        ? generateLayouts(activeTab, [...projectSlugs])
        : ssrLayouts;
    const encodeOptions = {
      mode: persistOptions.mode,
      itemIds: persistOptions.itemIds,
    };
    const clear = layoutPresetEqualsDefault(synced, defaults, encodeOptions);
    const nextPreset = clear ? null : encodeLayoutPreset(synced, encodeOptions);

    if (isMain) {
      void setHomeState({ gridLayout: nextPreset });
    } else {
      void setProjectState({ gridLayout: nextPreset });
    }

    return nextPreset;
  };

  return { layouts: resolved, preset, activeTab, writePreset };
}

function InteractiveGridResponsive({
  children,
  layouts: ssrLayouts,
  mode,
  width,
  persistOptions,
}: {
  children: ReactNode;
  layouts: ResponsiveLayouts;
  mode: GridLayoutMode;
  width: number;
  persistOptions: GridPersistOptions;
}) {
  const {
    layouts: urlLayouts,
    preset,
    activeTab,
    writePreset,
  } = usePersistedLayouts({
    mode,
    ssrLayouts,
    persistOptions,
  });

  const [layouts, setLayouts] = useState(urlLayouts);
  const pendingPresetRef = useRef<string | null | undefined>(undefined);

  const adoptUrlLayouts = useEffectEvent(() => {
    setLayouts(urlLayouts);
  });

  useLayoutEffect(() => {
    const pending = pendingPresetRef.current;
    if (pending !== undefined) {
      const pendingMatches =
        pending === null ? preset === null : preset === pending;
      if (pendingMatches) {
        pendingPresetRef.current = undefined;
        return;
      }
      pendingPresetRef.current = undefined;
    }
    adoptUrlLayouts();
  }, [preset, activeTab]);

  const policyLayouts = applyResizePolicyToLayouts(layouts, mode);
  const rowHeight = rowHeightForContainerWidth(width);

  const persistUserLayout = (layout: Layout) => {
    capture("grid_layout_changed");

    const breakpoint = getBreakpointFromWidth(
      GRID_RESPONSIVE_STATIC_PROPS.breakpoints,
      width,
    );
    const cols =
      GRID_RESPONSIVE_STATIC_PROPS.cols[
        breakpoint as keyof typeof GRID_RESPONSIVE_STATIC_PROPS.cols
      ];
    const policyLayout = applyResizePolicyToLayout(layout, mode, cols);
    const synced = syncLayoutsForPersistence(policyLayout, breakpoint, layouts);

    setLayouts(mergeCanonicalBreakpoints(layouts, synced));
    pendingPresetRef.current = writePreset(synced);
  };

  return (
    <Responsive
      dragConfig={{ enabled: true, cancel: ".cancelDrag" }}
      resizeConfig={{ enabled: true }}
      width={width}
      className={
        mode === MAIN_GRID_LAYOUT_MODE
          ? undefined
          : "duration-1000 animate-in fade-in"
      }
      layouts={policyLayouts}
      onDragStop={persistUserLayout}
      onResizeStop={persistUserLayout}
      {...GRID_RESPONSIVE_STATIC_PROPS}
      rowHeight={rowHeight}
    >
      {children}
    </Responsive>
  );
}

export default function GridResponsive({
  children,
  layouts,
  mode,
  width,
  interactive,
  persistOptions,
}: {
  children: ReactNode;
  layouts: ResponsiveLayouts;
  mode: GridLayoutMode;
  width: number;
  interactive: boolean;
  persistOptions: GridPersistOptions;
}) {
  if (!interactive) {
    return (
      <StaticGridResponsive layouts={layouts} mode={mode} width={width}>
        {children}
      </StaticGridResponsive>
    );
  }

  return (
    <InteractiveGridResponsive
      layouts={layouts}
      mode={mode}
      width={width}
      persistOptions={persistOptions}
    >
      {children}
    </InteractiveGridResponsive>
  );
}
