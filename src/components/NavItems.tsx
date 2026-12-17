"use client";

import { startTransition, useOptimistic } from "react";
import { useQueryStates } from "nuqs";

import { PillTabs } from "@/components/ui/pill-tabs-group";

import { capture } from "@/lib/analytics";
import { MAIN_GRID_TABPANEL_ID } from "@/lib/site/constants";
import { tabs, tabsTypeSchema, type TabsType } from "@/lib/site/tabs";
import { homeParsers, homeQueryStateOptions } from "@/lib/site/url-state";

function mainGridTabId(tabId: TabsType) {
  return `main-grid-tab-${tabId}`;
}

function mainGridTabLabelId(tabId: TabsType) {
  return `${mainGridTabId(tabId)}-label`;
}

export default function NavItemsClient({
  initialTab,
}: {
  initialTab: TabsType;
}) {
  const [{ activeTab }, setHomeState] = useQueryStates(homeParsers, {
    ...homeQueryStateOptions,
    history: "push",
    shallow: false,
  });
  const liveTab = activeTab ?? initialTab;
  const [optimisticTab, setOptimisticTab] = useOptimistic(liveTab);
  const isPending = optimisticTab !== liveTab;

  function commitTab(tab: TabsType) {
    if (tab === optimisticTab) return;

    capture("grid_tab_switched", { tab });

    startTransition(() => {
      setOptimisticTab(tab);
      void setHomeState({
        activeTab: tab,
        gridLayout: null,
      });
    });
  }

  function handleValueChange(value: string) {
    const parsed = tabsTypeSchema.safeParse(value);
    if (!parsed.success) return;
    commitTab(parsed.data);
  }

  return (
    <div
      aria-label="Switch main grid view"
      data-active-tab={optimisticTab}
      aria-busy={isPending || undefined}
      data-pending={isPending || undefined}
    >
      <PillTabs.Root value={optimisticTab} onValueChange={handleValueChange}>
        <PillTabs.List size="default" aria-label="Main grid views">
          {tabs.map((tabId) => (
            <PillTabs.Item
              key={tabId}
              id={mainGridTabId(tabId)}
              value={tabId}
              aria-controls={MAIN_GRID_TABPANEL_ID}
              render={
                <button
                  type="button"
                  aria-labelledby={mainGridTabLabelId(tabId)}
                />
              }
            >
              <span id={mainGridTabLabelId(tabId)}>{tabId}</span>
            </PillTabs.Item>
          ))}
        </PillTabs.List>
      </PillTabs.Root>
    </div>
  );
}
