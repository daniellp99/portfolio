"use client";

import { useQueryStates } from "nuqs";
import { useActionState, useTransition, type FormEvent } from "react";

import { FieldError } from "@/components/ui/field";
import { PillTabs } from "@/components/ui/pill-tabs-group";

import {
  switchMainGridTabDocumentAction,
  switchMainGridTabFormAction,
  type MainGridTabFormState,
} from "@/features/home/home-actions";
import { capture } from "@/lib/analytics";
import { formDataFromSubmit } from "@/lib/form/submit-data";
import { MAIN_GRID_TABPANEL_ID } from "@/lib/site/constants";
import { tabs, tabsTypeSchema, type TabsType } from "@/lib/site/tabs";
import { homeParsers, homeQueryStateOptions } from "@/lib/site/url-state";

function mainGridTabId(tabId: TabsType) {
  return `main-grid-tab-${tabId}`;
}

function mainGridTabLabelId(tabId: TabsType) {
  return `${mainGridTabId(tabId)}-label`;
}

export default function NavItemsClient() {
  const [, startTransition] = useTransition();
  const [homeState, setHomeState] = useQueryStates(homeParsers, {
    ...homeQueryStateOptions,
    history: "push",
    shallow: true,
    startTransition,
  });

  const urlState: MainGridTabFormState = {
    status: "ok",
    activeTab: homeState.activeTab,
  };

  const [state, formAction, isPending] = useActionState(
    switchMainGridTabFormAction,
    urlState,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = formDataFromSubmit(event);
    const parsed = tabsTypeSchema.safeParse(formData.get("tab"));
    startTransition(() => {
      if (parsed.success) {
        capture("grid_tab_switched", { tab: parsed.data });
        void setHomeState({
          activeTab: parsed.data,
          gridLayout: null,
        });
      }
      formAction(formData);
    });
  }

  const activeTab = homeState.activeTab;
  const error = state.status === "error" ? state.error : null;

  return (
    <form
      action={switchMainGridTabDocumentAction}
      onSubmit={handleSubmit}
      aria-label="Switch main grid view"
      data-active-tab={activeTab}
      aria-busy={isPending || undefined}
      data-pending={isPending || undefined}
    >
      <PillTabs.Root value={activeTab}>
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
