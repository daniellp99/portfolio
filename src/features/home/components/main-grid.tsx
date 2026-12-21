import { connection } from "next/server";
import {
  Suspense,
  ViewTransition,
  type ComponentProps,
  type CSSProperties,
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
import { MAIN_GRID_PROJECT_SLOT_COUNT } from "@/lib/site/grid/config";
import { mainGridAllowedLayoutIds } from "@/lib/site/grid";
import { homeSearchParamsCache } from "@/lib/site/url-state";
import { cn } from "@/lib/utils";

function mainGridCardTransitionName(id: string) {
  return `main-grid-${id}`;
}

function mainGridProjectTransitionName(index: number) {
  return `main-grid-project-${index}`;
}

function MainGridCard({
  name,
  children,
  flexCol = false,
  ...cardProps
}: {
  name: string;
  children: ReactNode;
  flexCol?: boolean;
} & Omit<ComponentProps<typeof Card>, "variant" | "children">) {
  return (
    <ViewTransition name={name} share="main-grid-card" default="none">
      {flexCol ? (
        <Card variant="item" className="size-full flex flex-col" {...cardProps}>
          {children}
        </Card>
      ) : (
        <Card variant="item" className="size-full" {...cardProps}>
          {children}
        </Card>
      )}
    </ViewTransition>
  );
}

function MainGridLayoutItem({
  name,
  children,
  className,
  style,
  flexCol,
  ...cardProps
}: {
  name: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  flexCol?: boolean;
} & Omit<
  ComponentProps<typeof Card>,
  "variant" | "children" | "className" | "style"
>) {
  return (
    <div className={cn("size-full", className)} style={style}>
      <MainGridCard name={name} flexCol={flexCol} {...cardProps}>
        {children}
      </MainGridCard>
    </div>
  );
}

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

function MainGridCards({ projectSlugs }: { projectSlugs: string[] }) {
  const ownerData = getOwnerData();

  return (
    <>
      <MainGridLayoutItem
        key="me"
        name={mainGridCardTransitionName("me")}
        data-card-role="about"
      >
        <Suspense fallback={<Skeleton className="size-full" />}>
          <AboutMe />
        </Suspense>
      </MainGridLayoutItem>
      <MainGridLayoutItem
        key="toggle-theme"
        name={mainGridCardTransitionName("toggle-theme")}
        data-card-role="chrome"
      >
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
      </MainGridLayoutItem>
      <MainGridLayoutItem
        key="skills"
        name={mainGridCardTransitionName("skills")}
        data-card-role="about"
      >
        <SkillsCard />
      </MainGridLayoutItem>
      <MainGridLayoutItem
        key="maps"
        name={mainGridCardTransitionName("maps")}
        data-card-role="about"
      >
        <Suspense fallback={<MapCardSkeleton />}>
          <MapCard tooltip={ownerData.avatarMarkerTooltip} />
        </Suspense>
      </MainGridLayoutItem>
      <MainGridLayoutItem
        key="contributions"
        name={mainGridCardTransitionName("contributions")}
        data-card-role="activity"
        flexCol
      >
        <Suspense fallback={<ContributionsCardSkeleton />}>
          <ContributionsCardLoader />
        </Suspense>
      </MainGridLayoutItem>
      {projectSlugs.map((projectSlug, index) => (
        <MainGridLayoutItem
          key={projectSlug}
          name={mainGridProjectTransitionName(index)}
          data-card-role="project"
        >
          <Suspense fallback={<ProjectCardSkeleton />}>
            <ProjectCard projectSlug={projectSlug} priority={index === 0} />
          </Suspense>
        </MainGridLayoutItem>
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
      <MainGridCards projectSlugs={projectSlugs} />
    </GridContainer>
  );
}

export function MainGridShellSkeleton() {
  return (
    <div aria-busy="true" className="main-grid-shell">
      <p className="sr-only" role="status">
        Loading…
      </p>
      <div className="main-grid-shell-item main-grid-shell-me">
        <MainGridCard
          name={mainGridCardTransitionName("me")}
          aria-hidden="true"
        >
          <Skeleton className="size-full" />
        </MainGridCard>
      </div>
      <div className="main-grid-shell-item main-grid-shell-maps">
        <MainGridCard
          name={mainGridCardTransitionName("maps")}
          aria-hidden="true"
        >
          <Skeleton className="size-full" />
        </MainGridCard>
      </div>
      <div className="main-grid-shell-item main-grid-shell-skills">
        <MainGridCard
          name={mainGridCardTransitionName("skills")}
          aria-hidden="true"
        >
          <Skeleton className="size-full" />
        </MainGridCard>
      </div>
      <div className="main-grid-shell-item main-grid-shell-toggle-theme">
        <MainGridCard
          name={mainGridCardTransitionName("toggle-theme")}
          aria-hidden="true"
        >
          <Skeleton className="size-full" />
        </MainGridCard>
      </div>
      <div className="main-grid-shell-item main-grid-shell-contributions">
        <MainGridCard
          name={mainGridCardTransitionName("contributions")}
          aria-hidden="true"
        >
          <ContributionsCardSkeleton />
        </MainGridCard>
      </div>
      {Array.from({ length: MAIN_GRID_PROJECT_SLOT_COUNT }, (_, index) => (
        <div
          key={mainGridProjectTransitionName(index)}
          className="main-grid-shell-item main-grid-shell-project"
        >
          <MainGridCard
            name={mainGridProjectTransitionName(index)}
            aria-hidden="true"
          >
            <ProjectCardSkeleton />
          </MainGridCard>
        </div>
      ))}
    </div>
  );
}
