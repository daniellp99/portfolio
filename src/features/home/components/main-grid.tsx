import { headers } from "next/headers";
import { connection } from "next/server";
import { Suspense, ViewTransition, type ReactNode } from "react";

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

function MainGridCardTransition({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <ViewTransition
      name={`main-grid-card-${id}`}
      share="grid-card-morph"
      default="none"
    >
      <div className="size-full min-h-0 min-w-0">{children}</div>
    </ViewTransition>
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
        <MainGridCardTransition id="me">
          {skeleton ? <Skeleton className="size-full" /> : <AboutMe />}
        </MainGridCardTransition>
      </Card>
      <Card key="toggle-theme" variant="item" data-card-role="chrome">
        <MainGridCardTransition id="toggle-theme">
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
        </MainGridCardTransition>
      </Card>
      <Card key="skills" variant="item" data-card-role="about">
        <MainGridCardTransition id="skills">
          {skeleton ? <Skeleton className="size-full" /> : <SkillsCard />}
        </MainGridCardTransition>
      </Card>
      <Card key="maps" variant="item" data-card-role="about">
        <MainGridCardTransition id="maps">
          {skeleton ? (
            <MapCardSkeleton />
          ) : (
            <Suspense fallback={<MapCardSkeleton />}>
              <MapCard tooltip={ownerData.avatarMarkerTooltip} />
            </Suspense>
          )}
        </MainGridCardTransition>
      </Card>
      <Card
        key="contributions"
        variant="item"
        data-card-role="activity"
        className="flex flex-col"
      >
        <MainGridCardTransition id="contributions">
          {skeleton ? (
            <ContributionsCardSkeleton />
          ) : (
            <Suspense fallback={<ContributionsCardSkeleton />}>
              <ContributionsCardLoader />
            </Suspense>
          )}
        </MainGridCardTransition>
      </Card>
      {projectSlugs.map((projectSlug, index) => (
        <Card key={projectSlug} variant="item" data-card-role="project">
          <MainGridCardTransition id={projectSlug}>
            {skeleton ? (
              <ProjectCardSkeleton />
            ) : (
              <Suspense fallback={<ProjectCardSkeleton />}>
                <ProjectCard projectSlug={projectSlug} priority={index === 0} />
              </Suspense>
            )}
          </MainGridCardTransition>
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
  return <MainGridSkeletonShell activeTab="All" layoutPreset={null} />;
}

export async function MainGridSkeleton() {
  return (
    <MainGridSkeletonShell
      activeTab={homeSearchParamsCache.get("activeTab")}
      layoutPreset={homeSearchParamsCache.get("gridLayout")}
    />
  );
}
