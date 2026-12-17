"use server";

import { redirectWithHomeSearchParams } from "@/lib/site/home-search-params-redirect";
import { tabsTypeSchema } from "@/lib/site/tabs";

export async function switchMainGridTabFormAction(
  formData: FormData,
): Promise<void> {
  const parsed = tabsTypeSchema.safeParse(formData.get("tab"));
  if (!parsed.success) {
    return redirectWithHomeSearchParams({});
  }

  return redirectWithHomeSearchParams({
    activeTab: parsed.data,
    gridLayout: null,
  });
}
