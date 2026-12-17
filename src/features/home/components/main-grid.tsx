import { connection } from "next/server";
import {
  Suspense,
  ViewTransition,
  type ComponentProps,
  type ReactNode,
} from "react";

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
import { cn } from "@/lib/utils";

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

function MainGridMorphCard({
  id,
  cardRole,
  children,
  className,
  style,
  ...itemProps
}: {
  id: string;
  cardRole: "about" | "chrome" | "activity" | "project";
  children: ReactNode;
} & Omit<ComponentProps<"div">, "children">) {
  return (
    <div
      className={cn("size-full min-h-0 min-w-0", className)}
      style={style}
      {...itemProps}
    >
      <ViewTransition
        name={`main-grid-card-${id}`}
        share="grid-card-morph"
        default="none"
      >
        <Card
          variant="item"
          data-card-role={cardRole}
          className={
            cardRole === "activity"
              ? "flex size-full min-h-0 min-w-0 flex-col"
              : "size-full min-h-0 min-w-0"
          }
        >
          {children}
        </Card>
      </ViewTransition>
    </div>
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
      <MainGridMorphCard key="me" id="me" cardRole="about">
        {skeleton ? <Skeleton className="size-full" /> : <AboutMe />}
      </MainGridMorphCard>
      <MainGridMorphCard key="toggle-theme" id="toggle-theme" cardRole="chrome">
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
      </MainGridMorphCard>
      <MainGridMorphCard key="skills" id="skills" cardRole="about">
        {skeleton ? <Skeleton className="size-full" /> : <SkillsCard />}
      </MainGridMorphCard>
      <MainGridMorphCard key="maps" id="maps" cardRole="about">
        {skeleton ? (
          <MapCardSkeleton />
        ) : (
          <Suspense fallback={<MapCardSkeleton />}>
            <MapCard tooltip={ownerData.avatarMarkerTooltip} />
          </Suspense>
        )}
      </MainGridMorphCard>
      <MainGridMorphCard
        key="contributions"
        id="contributions"
        cardRole="activity"
      >
        {skeleton ? (
          <ContributionsCardSkeleton />
        ) : (
          <Suspense fallback={<ContributionsCardSkeleton />}>
            <ContributionsCardLoader />
          </Suspense>
        )}
      </MainGridMorphCard>
      {projectSlugs.map((projectSlug, index) => (
        <MainGridMorphCard
          key={projectSlug}
          id={projectSlug}
          cardRole="project"
        >
          {skeleton ? (
            <ProjectCardSkeleton />
          ) : (
            <Suspense fallback={<ProjectCardSkeleton />}>
              <ProjectCard projectSlug={projectSlug} priority={index === 0} />
            </Suspense>
          )}
        </MainGridMorphCard>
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
