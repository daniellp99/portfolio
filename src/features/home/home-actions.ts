"use server";

import { redirectHomeSearchParamsForDocumentPost } from "@/lib/site/home-search-params-redirect";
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

  const tab = parsed.data;
  if (tab === prevState.activeTab) {
    return { status: "ok", activeTab: tab };
  }

  await redirectHomeSearchParamsForDocumentPost({
    activeTab: tab,
    gridLayout: null,
  });

  return { status: "ok", activeTab: tab };
}
