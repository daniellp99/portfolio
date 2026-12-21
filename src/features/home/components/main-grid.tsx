import { connection } from "next/server";
import { Suspense } from "react";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import ThemeToggle from "@/components/ThemeToggle";

import {
  ContributionsCard,
  ContributionsCardSkeleton,
} from "@/features/contributions/components/contributions-card";
import { getGithubContributionsForMonth } from "@/features/contributions/contributions-queries";
import { resolveContributionsYearMonth } from "@/features/contributions/lib/contributions-month";
import { GridContainer } from "@/features/home/components/grid-container";
import { MapCard } from "@/features/home/components/map/MapCard";
import { MapCardSkeleton } from "@/features/home/components/map/MapCardSkeleton";
import { getLayouts } from "@/features/home/home-queries";
import { AboutMe } from "@/features/owner/components/about-me";
import { SkillsCard } from "@/features/owner/components/skills-card";
import { getOwnerData } from "@/features/owner/owner-queries";
import {
  ProjectCard,
  ProjectCardSkeleton,
} from "@/features/projects/components/project-card";
import { getProjectSlugs } from "@/features/projects/projects-queries";
import { MAIN_GRID_LAYOUT_MODE } from "@/lib/site/constants";
import { mainGridAllowedLayoutIds } from "@/lib/site/grid";
import type { TabsType } from "@/lib/site/tabs";
import { homeSearchParamsCache } from "@/lib/site/url-state";

async function ContributionsCardLoader() {
  await connection();
  const ownerData = getOwnerData();
  const login = ownerData.githubUser.trim();
  const { year, month } = resolveContributionsYearMonth(
    homeSearchParamsCache.get("contributionsMonth"),
  );

  const contributionsPromise = login
    ? getGithubContributionsForMonth(login, year, month)
    : null;

  return (
    <ContributionsCard
      year={year}
      month={month}
      contributionsPromise={contributionsPromise}
    />
  );
}

function MainGridCards({
  projectSlugs,
  skeleton,
}: {
  projectSlugs: string[];
  skeleton: boolean;
}) {
  const ownerData = getOwnerData();

  return (
    <>
      <Card key="me" variant="item" data-card-role="about">
        {skeleton ? (
          <Skeleton className="size-full" />
        ) : (
          <Suspense fallback={<Skeleton className="size-full" />}>
            <AboutMe />
          </Suspense>
        )}
      </Card>
      <Card key="toggle-theme" variant="item" data-card-role="chrome">
        {skeleton ? (
          <Skeleton className="size-full" />
        ) : (
          <Suspense
            fallback={
              <div className="flex size-full items-center justify-center">
                <div className="cancelDrag">
                  <Skeleton
                    variant="pill"
                    className="h-10 w-full max-w-[calc(--spacing(10)*2+4px)]"
                  />
                </div>
              </div>
            }
          >
            <ThemeToggle />
          </Suspense>
        )}
      </Card>
      <Card key="skills" variant="item" data-card-role="about">
        {skeleton ? <Skeleton className="size-full" /> : <SkillsCard />}
      </Card>
      <Card key="maps" variant="item" data-card-role="about">
        {skeleton ? (
          <MapCardSkeleton />
        ) : (
          <Suspense fallback={<MapCardSkeleton />}>
            <MapCard tooltip={ownerData.avatarMarkerTooltip} />
          </Suspense>
        )}
      </Card>
      <Card
        key="contributions"
        variant="item"
        data-card-role="activity"
        className="flex flex-col"
      >
        {skeleton ? (
          <ContributionsCardSkeleton />
        ) : (
          <Suspense fallback={<ContributionsCardSkeleton />}>
            <ContributionsCardLoader />
          </Suspense>
        )}
      </Card>
      {projectSlugs.map((projectSlug, index) => (
        <Card key={projectSlug} variant="item" data-card-role="project">
          {skeleton ? (
            <ProjectCardSkeleton />
          ) : (
            <Suspense fallback={<ProjectCardSkeleton />}>
              <ProjectCard projectSlug={projectSlug} priority={index === 0} />
            </Suspense>
          )}
        </Card>
      ))}
    </>
  );
}

export async function MainGrid({
  ssrInitialWidth,
}: {
  ssrInitialWidth: number;
}) {
  const projectSlugs = await getProjectSlugs();

  const activeTab = homeSearchParamsCache.get("activeTab");
  const layoutPreset = homeSearchParamsCache.get("gridLayout");
  const layouts = getLayouts({
    mode: MAIN_GRID_LAYOUT_MODE,
    activeTab,
    projectSlugs,
    layoutPreset,
  });
  const allowedLayoutIds = mainGridAllowedLayoutIds(projectSlugs);

  return (
    <GridContainer
      layouts={layouts}
      mode={MAIN_GRID_LAYOUT_MODE}
      ssrInitialWidth={ssrInitialWidth}
      persistOptions={{
        mode: MAIN_GRID_LAYOUT_MODE,
        itemIds: allowedLayoutIds,
        activeTab,
        projectSlugs,
      }}
    >
      <MainGridCards projectSlugs={projectSlugs} skeleton={false} />
    </GridContainer>
  );
}

async function MainGridSkeletonShell({
  activeTab,
  layoutPreset,
  ssrInitialWidth,
}: {
  activeTab: TabsType;
  layoutPreset: string | null;
  ssrInitialWidth: number;
}) {
  const projectSlugs = await getProjectSlugs();
  const layouts = getLayouts({
    mode: MAIN_GRID_LAYOUT_MODE,
    activeTab,
    projectSlugs,
    layoutPreset,
  });
  const allowedLayoutIds = mainGridAllowedLayoutIds(projectSlugs);

  return (
    <GridContainer
      layouts={layouts}
      mode={MAIN_GRID_LAYOUT_MODE}
      ssrInitialWidth={ssrInitialWidth}
      interactive={false}
      persistOptions={{
        mode: MAIN_GRID_LAYOUT_MODE,
        itemIds: allowedLayoutIds,
        activeTab,
        projectSlugs,
      }}
    >
      <MainGridCards projectSlugs={projectSlugs} skeleton />
    </GridContainer>
  );
}

export function MainGridShellSkeleton() {
  return (
    <div
      aria-busy="true"
      className="grid w-full grid-cols-2 gap-3.75 p-3.75 md:grid-cols-4 md:gap-4 md:p-4"
    >
      <p className="sr-only" role="status">
        Loading…
      </p>
      <Card
        variant="item"
        aria-hidden="true"
        className="col-span-2 aspect-square"
      >
        <Skeleton className="size-full" />
      </Card>
      <Card
        variant="item"
        aria-hidden="true"
        className="col-span-2 aspect-2/1 md:col-span-1 md:aspect-square"
      >
        <Skeleton className="size-full" />
      </Card>
      <Card variant="item" aria-hidden="true" className="aspect-square">
        <Skeleton className="size-full" />
      </Card>
      <Card variant="item" aria-hidden="true" className="aspect-square">
        <Skeleton className="size-full" />
      </Card>
      <Card variant="item" aria-hidden="true" className="aspect-square">
        <Skeleton className="size-full" />
      </Card>
      <Card variant="item" aria-hidden="true" className="aspect-square">
        <Skeleton className="size-full" />
      </Card>
      <Card
        variant="item"
        aria-hidden="true"
        className="col-span-2 aspect-2/1 md:col-span-1 md:aspect-square"
      >
        <ContributionsCardSkeleton />
      </Card>
      <Card
        variant="item"
        aria-hidden="true"
        className="col-span-2 aspect-2/1 md:col-span-1 md:aspect-square"
      >
        <ProjectCardSkeleton />
      </Card>
    </div>
  );
}

export function MainGridBootSkeleton({
  ssrInitialWidth,
}: {
  ssrInitialWidth: number;
}) {
  return (
    <MainGridSkeletonShell
      activeTab="All"
      layoutPreset={null}
      ssrInitialWidth={ssrInitialWidth}
    />
  );
}

export function MainGridSkeleton({
  ssrInitialWidth,
}: {
  ssrInitialWidth: number;
}) {
  return (
    <MainGridSkeletonShell
      activeTab={homeSearchParamsCache.get("activeTab")}
      layoutPreset={homeSearchParamsCache.get("gridLayout")}
      ssrInitialWidth={ssrInitialWidth}
    />
  );
}
