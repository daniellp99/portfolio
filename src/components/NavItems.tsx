"use client";

import { useSearchParams } from "next/navigation";
import { startTransition, useActionState, useOptimistic } from "react";

import { FieldError } from "@/components/ui/field";
import { PillTabs } from "@/components/ui/pill-tabs-group";

import {
  switchMainGridTabFormAction,
  type MainGridTabFormState,
} from "@/features/home/home-actions";
import { capture } from "@/lib/analytics";
import { MAIN_GRID_TABPANEL_ID } from "@/lib/site/constants";
import { tabs, tabsTypeSchema, type TabsType } from "@/lib/site/tabs";

function mainGridTabId(tabId: TabsType) {
  return `main-grid-tab-${tabId}`;
}

function mainGridTabLabelId(tabId: TabsType) {
  return `${mainGridTabId(tabId)}-label`;
}

function tabFromSearchParams(searchParams: URLSearchParams): TabsType {
  const parsed = tabsTypeSchema.safeParse(searchParams.get("tab"));
  return parsed.success ? parsed.data : "All";
}

export default function NavItemsClient() {
  const searchParams = useSearchParams();
  const urlTab = tabFromSearchParams(searchParams);
  const urlState: MainGridTabFormState = {
    status: "ok",
    activeTab: urlTab,
  };

  const [state, formAction, isPending] = useActionState(
    switchMainGridTabFormAction,
    urlState,
  );
  const [optimisticState, setOptimisticState] = useOptimistic(
    state.status === "error" ? state : urlState,
    (_current, next: MainGridTabFormState) => next,
  );

  function handleValueChange(value: string) {
    const parsed = tabsTypeSchema.safeParse(value);
    if (!parsed.success) return;
    if (parsed.data === optimisticState.activeTab) return;

    capture("grid_tab_switched", { tab: parsed.data });
    startTransition(() => {
      setOptimisticState({ status: "ok", activeTab: parsed.data });
    });
  }

  const error =
    state.status === "error"
      ? state.error
      : optimisticState.status === "error"
        ? optimisticState.error
        : null;

  return (
    <form
      action={formAction}
      aria-label="Switch main grid view"
      data-active-tab={optimisticState.activeTab}
      aria-busy={isPending || undefined}
      data-pending={isPending || undefined}
    >
      <PillTabs.Root
        value={optimisticState.activeTab}
        onValueChange={handleValueChange}
      >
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
      <FieldError className="sr-only">{error}</FieldError>
    </form>
  );
}
