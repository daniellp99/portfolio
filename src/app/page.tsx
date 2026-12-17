import { Metadata } from "next";

import { Skeleton } from "@/components/ui/skeleton";

import DirectionalTransition from "@/components/DirectionalTransition";
import { SlideSuspense } from "@/components/SlideSuspense";
import { NavBar } from "@/components/nav-bar";
import { NavItems } from "@/features/home/components/nav-items";
import {
  MainGrid,
  MainGridSkeleton,
} from "@/features/home/components/main-grid";
import { HomeJsonLd } from "@/features/owner/components/home-json-ld";
import { getOwnerData } from "@/features/owner/owner-queries";
import { MAIN_GRID_TABPANEL_ID } from "@/lib/site/constants";
import { GRID_SECTION_CLASS_NAME } from "@/lib/site/grid";
import { buildHomeMetadata } from "@/lib/site/metadata";
import { homeSearchParamsCache } from "@/lib/site/url-state";
import { cn } from "@/lib/utils";

type PageSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

export async function generateMetadata(): Promise<Metadata> {
  const ownerData = getOwnerData();

  return buildHomeMetadata(ownerData);
}

function NavItemsSkeleton() {
  return <Skeleton variant="pill" className="h-12 w-68.25" />;
}

async function HomeContent({
  searchParams,
  contactEmail,
}: {
  searchParams: PageSearchParams;
  contactEmail: string;
}) {
  await homeSearchParamsCache.parse(searchParams);

  return (
    <>
      <NavBar contactEmail={contactEmail}>
        <NavItems />
      </NavBar>
      <section
        id={MAIN_GRID_TABPANEL_ID}
        role="tabpanel"
        aria-label="Portfolio grid"
        className={cn("group/main", GRID_SECTION_CLASS_NAME)}
      >
        <MainGrid />
      </section>
    </>
  );
}

export default function HomePage(props: { searchParams: PageSearchParams }) {
  const contactEmail = getOwnerData().email;

  return (
    <DirectionalTransition>
      <HomeJsonLd />
      <SlideSuspense
        fallback={
          <>
            <NavBar contactEmail={contactEmail}>
              <NavItemsSkeleton />
            </NavBar>
            <section
              id={MAIN_GRID_TABPANEL_ID}
              role="tabpanel"
              aria-label="Portfolio grid"
              className={cn("group/main", GRID_SECTION_CLASS_NAME)}
            >
              <MainGridSkeleton />
            </section>
          </>
        }
      >
        <HomeContent
          searchParams={props.searchParams}
          contactEmail={contactEmail}
        />
      </SlideSuspense>
    </DirectionalTransition>
  );
}
