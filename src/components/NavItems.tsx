"use client";

import { useQueryStates } from "nuqs";
import {
  startTransition,
  useOptimistic,
  useRef,
  type FormEvent,
} from "react";

import { PillTabs } from "@/components/ui/pill-tabs-group";

import { switchMainGridTabFormAction } from "@/features/home/home-actions";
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
  const skipSubmitForTab = useRef<TabsType | null>(null);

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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const tabValue =
      submitter instanceof HTMLButtonElement ? submitter.value : null;
    const parsed = tabsTypeSchema.safeParse(tabValue);
    if (!parsed.success) return;

    if (skipSubmitForTab.current === parsed.data) {
      skipSubmitForTab.current = null;
      return;
    }

    commitTab(parsed.data);
  }

  function handleValueChange(value: string) {
    const parsed = tabsTypeSchema.safeParse(value);
    if (!parsed.success) return;
    if (parsed.data === optimisticTab) return;

    skipSubmitForTab.current = parsed.data;
    commitTab(parsed.data);
  }

  return (
    <form
      action={switchMainGridTabFormAction}
      onSubmit={handleSubmit}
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
                  type="submit"
                  name="tab"
                  value={tabId}
                  aria-labelledby={mainGridTabLabelId(tabId)}
                />
              }
            >
              <span id={mainGridTabLabelId(tabId)}>{tabId}</span>
            </PillTabs.Item>
          ))}
        </PillTabs.List>
      </PillTabs.Root>
    </form>
  );
}
