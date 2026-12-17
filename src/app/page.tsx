import { Metadata } from "next";
import { Suspense, ViewTransition } from "react";

import DirectionalTransition from "@/components/DirectionalTransition";
import {
  MainGrid,
  MainGridBootSkeleton,
  MainGridSkeleton,
} from "@/features/home/components/main-grid";
import { HomeJsonLd } from "@/features/owner/components/home-json-ld";
import { getOwnerData } from "@/features/owner/owner-queries";
import { MAIN_GRID_TABPANEL_ID } from "@/lib/site/constants";
import { GRID_SECTION_CLASS_NAME } from "@/lib/site/grid";
import { buildHomeMetadata } from "@/lib/site/metadata";
import {
  homeSearchParamsCache,
  type PageSearchParams,
} from "@/lib/site/url-state";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const ownerData = getOwnerData();

  return buildHomeMetadata(ownerData);
}

async function HomeGridFromSearchParams({
  searchParams,
}: {
  searchParams: PageSearchParams;
}) {
  await homeSearchParamsCache.parse(searchParams);

  return (
    <Suspense fallback={<MainGridSkeleton />}>
      <MainGrid />
    </Suspense>
  );
}

export default function HomePage(props: { searchParams: PageSearchParams }) {
  return (
    <DirectionalTransition>
      <HomeJsonLd />
      <section
        id={MAIN_GRID_TABPANEL_ID}
        role="tabpanel"
        aria-label="Portfolio grid"
        className={cn("group/main", GRID_SECTION_CLASS_NAME)}
      >
        <Suspense
          fallback={
            <ViewTransition enter="slide-up" default="none">
              <MainGridBootSkeleton />
            </ViewTransition>
          }
        >
          <HomeGridFromSearchParams searchParams={props.searchParams} />
        </Suspense>
      </section>
    </DirectionalTransition>
  );
}
