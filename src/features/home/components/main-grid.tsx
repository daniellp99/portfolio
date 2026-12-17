import { headers } from "next/headers";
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
import {
  gridSectionInitialWidth,
  mainGridAllowedLayoutIds,
} from "@/lib/site/grid";
import type { TabsType } from "@/lib/site/tabs";
import { homeSearchParamsCache } from "@/lib/site/url-state";
import { gridInitialWidthFromHeaders } from "@/lib/site/viewport-from-headers";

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
      <Card variant="item" key="me" data-card-role="about">
        {skeleton ? <Skeleton className="size-full" /> : <AboutMe />}
      </Card>
      <Card variant="item" key="toggle-theme" data-card-role="chrome">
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
      <Card variant="item" key="skills" data-card-role="about">
        {skeleton ? <Skeleton className="size-full" /> : <SkillsCard />}
      </Card>
      <Card variant="item" key="maps" data-card-role="about">
        {skeleton ? (
          <MapCardSkeleton />
        ) : (
          <Suspense fallback={<MapCardSkeleton />}>
            <MapCard tooltip={ownerData.avatarMarkerTooltip} />
          </Suspense>
        )}
      </Card>
      <Card
        variant="item"
        key="contributions"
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
        <Card variant="item" key={projectSlug} data-card-role="project">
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

export async function MainGrid() {
  const [headerList, projectSlugs] = await Promise.all([
    headers(),
    getProjectSlugs(),
  ]);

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
      ssrInitialWidth={gridInitialWidthFromHeaders(headerList)}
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

const SKELETON_VIEWPORT_WIDTH = 1350;

async function MainGridSkeletonShell({
  activeTab,
  layoutPreset,
}: {
  activeTab: TabsType;
  layoutPreset: string | null;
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
      ssrInitialWidth={gridSectionInitialWidth(SKELETON_VIEWPORT_WIDTH)}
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

export async function MainGridBootSkeleton() {
  return (
    <MainGridSkeletonShell
      activeTab="All"
      layoutPreset={null}
    />
  );
}

export async function MainGridSkeleton() {
  return (
    <MainGridSkeletonShell
      activeTab={homeSearchParamsCache.get("activeTab")}
      layoutPreset={homeSearchParamsCache.get("gridLayout")}
    />
  );
}
