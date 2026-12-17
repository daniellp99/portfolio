"use server";

import { redirectWithHomeSearchParams } from "@/lib/site/home-search-params-redirect";
import { tabsTypeSchema, type TabsType } from "@/lib/site/tabs";

export type MainGridTabFormState =
  | { status: "ok"; activeTab: TabsType }
  | { status: "error"; activeTab: TabsType; error: string };

export async function switchMainGridTabFormAction(
  prevState: MainGridTabFormState,
  formData: FormData,
): Promise<MainGridTabFormState> {
  const parsed = tabsTypeSchema.safeParse(formData.get("tab"));
  if (!parsed.success) {
    return {
      status: "error",
      activeTab: prevState.activeTab,
      error: "Choose a valid view tab.",
    };
  }

  return { status: "ok", activeTab: parsed.data };
}

export async function switchMainGridTabDocumentAction(
  formData: FormData,
): Promise<never> {
  const parsed = tabsTypeSchema.safeParse(formData.get("tab"));
  if (!parsed.success) {
    return redirectWithHomeSearchParams({});
  }

  return redirectWithHomeSearchParams({
    activeTab: parsed.data,
    gridLayout: null,
  });
}
