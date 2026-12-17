import { Metadata } from "next";
import { headers } from "next/headers";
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
import { gridInitialWidthFromHeaders } from "@/lib/site/viewport-from-headers";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const ownerData = getOwnerData();

  return buildHomeMetadata(ownerData);
}

async function HomeGridFromSearchParams({
  searchParams,
  ssrInitialWidth,
}: {
  searchParams: PageSearchParams;
  ssrInitialWidth: number;
}) {
  await homeSearchParamsCache.parse(searchParams);

  return (
    <Suspense
      fallback={<MainGridSkeleton ssrInitialWidth={ssrInitialWidth} />}
    >
      <MainGrid ssrInitialWidth={ssrInitialWidth} />
    </Suspense>
  );
}

async function HomeGrid({
  searchParams,
}: {
  searchParams: PageSearchParams;
}) {
  const headerList = await headers();
  const ssrInitialWidth = gridInitialWidthFromHeaders(headerList);

  return (
    <Suspense
      fallback={
        <ViewTransition enter="slide-up" default="none">
          <MainGridBootSkeleton ssrInitialWidth={ssrInitialWidth} />
        </ViewTransition>
      }
    >
      <HomeGridFromSearchParams
        searchParams={searchParams}
        ssrInitialWidth={ssrInitialWidth}
      />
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
        <Suspense fallback={null}>
          <HomeGrid searchParams={props.searchParams} />
        </Suspense>
      </section>
    </DirectionalTransition>
  );
}
