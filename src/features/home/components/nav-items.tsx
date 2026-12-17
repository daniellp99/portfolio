import NavItemsClient from "@/components/NavItems";
import {
  loadHomeSearchParams,
  type PageSearchParams,
} from "@/lib/site/url-state";

export async function NavItems({
  searchParams,
}: {
  searchParams: PageSearchParams;
}) {
  const { activeTab } = await loadHomeSearchParams(searchParams);
  return <NavItemsClient initialTab={activeTab} />;
}
