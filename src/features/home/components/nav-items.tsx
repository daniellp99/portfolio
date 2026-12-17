import NavItemsClient from "@/components/NavItems";
import { homeSearchParamsCache } from "@/lib/site/url-state";

export function NavItems() {
  const activeTab = homeSearchParamsCache.get("activeTab");
  return <NavItemsClient initialTab={activeTab} />;
}
