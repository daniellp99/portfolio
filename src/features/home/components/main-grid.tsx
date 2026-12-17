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
import {
  resolveContributionsYearMonth,
  type ContributionsYearMonth,
} from "@/features/contributions/lib/contributions-month";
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
  applyResizePolicyToLayouts,
  generateLayouts,
  gridSectionInitialWidth,
  mainGridAllowedLayoutIds,
} from "@/lib/site/grid";
import {
  loadHomeSearchParams,
  type PageSearchParams,
} from "@/lib/site/url-state";
import { gridInitialWidthFromHeaders } from "@/lib/site/viewport-from-headers";

async function ContributionsCardLoader({
  contributionsMonth,
}: {
  contributionsMonth: ContributionsYearMonth | null;
}) {
  await connection();
  const ownerData = getOwnerData();
  const login = ownerData.githubUser.trim();
  const { year, month } = resolveContributionsYearMonth(contributionsMonth);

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

export async function MainGrid({
  searchParams,
}: {
  searchParams: PageSearchParams;
}) {
  const [headerList, projectSlugs, url] = await Promise.all([
    headers(),
    getProjectSlugs(),
    loadHomeSearchParams(searchParams),
  ]);

  const ownerData = getOwnerData();
  const { activeTab, gridLayout: layoutPreset, contributionsMonth } = url;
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
      <Card variant="item" key="me" data-card-role="about">
        <AboutMe />
      </Card>
      <Card variant="item" key="toggle-theme" data-card-role="chrome">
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
      </Card>
      <Card variant="item" key="skills" data-card-role="about">
        <SkillsCard />
      </Card>
      <Card variant="item" key="maps" data-card-role="about">
        <Suspense fallback={<MapCardSkeleton />}>
          <MapCard tooltip={ownerData.avatarMarkerTooltip} />
        </Suspense>
      </Card>
      <Card
        variant="item"
        key="contributions"
        data-card-role="activity"
        className="flex flex-col"
      >
        <Suspense fallback={<ContributionsCardSkeleton />}>
          <ContributionsCardLoader contributionsMonth={contributionsMonth} />
        </Suspense>
      </Card>
      {projectSlugs.map((projectSlug, index) => (
        <Card variant="item" key={projectSlug} data-card-role="project">
          <Suspense fallback={<ProjectCardSkeleton />}>
            <ProjectCard projectSlug={projectSlug} priority={index === 0} />
          </Suspense>
        </Card>
      ))}
    </GridContainer>
  );
}

const SKELETON_VIEWPORT_WIDTH = 1350;

export async function MainGridSkeleton() {
  const projectSlugs = await getProjectSlugs();
  const layouts = applyResizePolicyToLayouts(
    generateLayouts("All", projectSlugs),
    MAIN_GRID_LAYOUT_MODE,
  );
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
        activeTab: "All",
        projectSlugs,
      }}
    >
      <Card variant="item" key="me" data-card-role="about">
        <Skeleton className="size-full" />
      </Card>
      <Card variant="item" key="toggle-theme" data-card-role="chrome">
        <Skeleton className="size-full" />
      </Card>
      <Card variant="item" key="skills" data-card-role="about">
        <Skeleton className="size-full" />
      </Card>
      <Card variant="item" key="maps" data-card-role="about">
        <MapCardSkeleton />
      </Card>
      <Card
        variant="item"
        key="contributions"
        data-card-role="activity"
        className="flex flex-col"
      >
        <ContributionsCardSkeleton />
      </Card>
      {projectSlugs.map((projectSlug) => (
        <Card variant="item" key={projectSlug} data-card-role="project">
          <ProjectCardSkeleton />
        </Card>
      ))}
    </GridContainer>
  );
}
