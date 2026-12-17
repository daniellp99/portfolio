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
import type { PageSearchParams } from "@/lib/site/url-state";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const ownerData = getOwnerData();

  return buildHomeMetadata(ownerData);
}

function NavItemsSkeleton() {
  return <Skeleton variant="pill" className="h-12 w-68.25" />;
}

export default function HomePage(props: { searchParams: PageSearchParams }) {
  const contactEmail = getOwnerData().email;

  return (
    <DirectionalTransition>
      <HomeJsonLd />
      <NavBar contactEmail={contactEmail}>
        <SlideSuspense fallback={<NavItemsSkeleton />}>
          <NavItems searchParams={props.searchParams} />
        </SlideSuspense>
      </NavBar>
      <section
        id={MAIN_GRID_TABPANEL_ID}
        role="tabpanel"
        aria-label="Portfolio grid"
        className={cn("group/main", GRID_SECTION_CLASS_NAME)}
      >
        <SlideSuspense fallback={<MainGridSkeleton />}>
          <MainGrid searchParams={props.searchParams} />
        </SlideSuspense>
      </section>
    </DirectionalTransition>
  );
}
