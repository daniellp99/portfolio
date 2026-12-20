import { Suspense, ViewTransition } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { SlideSuspense } from "@/components/SlideSuspense";

import { CustomMDX } from "@/features/projects/components/mdx-remote";
import { ImageGridFromSearchParams } from "@/features/projects/components/image-grid";
import PostHogProjectView from "@/features/projects/components/posthog-project-view";
import { ProjectDetailCover } from "@/features/projects/components/project-cover";
import { ProjectJsonLd } from "@/features/projects/components/project-json-ld";
import { ProjectTitleHeading } from "@/features/projects/components/project-title-heading";
import { getProjectDetails } from "@/features/projects/projects-queries";
import { GRID_SECTION_CLASS_NAME } from "@/lib/site/grid";
import type { PageSearchParams } from "@/lib/site/url-state";

const typesetSectionClassName = "typeset typeset-docs max-w-[37em] size-full";

function ProjectTitleSkeleton() {
  return (
    <h1 className="font-sans text-6xl font-bold tracking-tight">
      <Skeleton
        as="span"
        className="inline-block h-lh w-2/5 max-w-xs align-text-bottom"
      />
    </h1>
  );
}

function ProjectDescriptionSkeleton() {
  return (
    <p className="text-4xl text-pretty">
      <Skeleton
        as="span"
        className="inline-block h-lh w-full align-text-bottom"
      />
      <br />
      <Skeleton
        as="span"
        className="inline-block h-lh w-full align-text-bottom"
      />
      <br />
      <Skeleton
        as="span"
        className="inline-block h-lh w-4/5 align-text-bottom"
      />
      <br />
      <Skeleton
        as="span"
        className="inline-block h-lh w-3/5 align-text-bottom"
      />
    </p>
  );
}

function ProjectMdxSkeleton() {
  return (
    <>
      <h2>
        <Skeleton
          as="span"
          className="inline-block h-lh w-20 align-text-bottom"
        />
      </h2>
      <p>
        <Skeleton
          as="span"
          className="inline-block h-lh w-full align-text-bottom"
        />
        <br />
        <Skeleton
          as="span"
          className="inline-block h-lh w-full align-text-bottom"
        />
        <br />
        <Skeleton
          as="span"
          className="inline-block h-lh w-4/5 align-text-bottom"
        />
      </p>
      <h2>
        <Skeleton
          as="span"
          className="inline-block h-lh w-24 align-text-bottom"
        />
      </h2>
      <ul>
        <li>
          <Skeleton
            as="span"
            className="inline-block h-lh w-full align-text-bottom"
          />
        </li>
        <li>
          <Skeleton
            as="span"
            className="inline-block h-lh w-11/12 align-text-bottom"
          />
        </li>
        <li>
          <Skeleton
            as="span"
            className="inline-block h-lh w-full align-text-bottom"
          />
        </li>
        <li>
          <Skeleton
            as="span"
            className="inline-block h-lh w-10/12 align-text-bottom"
          />
        </li>
        <li>
          <Skeleton
            as="span"
            className="inline-block h-lh w-9/12 align-text-bottom"
          />
        </li>
      </ul>
    </>
  );
}

function ProjectImageGridSkeleton() {
  return (
    <div
      data-testid="project-image-grid-skeleton"
      className="grid grid-cols-2 gap-3.75 md:grid-cols-4 md:gap-4"
    >
      <Skeleton
        variant="media"
        className="col-span-2 h-52 md:col-span-3 md:h-64"
      />
      <Skeleton
        variant="media"
        className="h-52 md:row-span-2 md:h-full md:min-h-64"
      />
      <Skeleton variant="media" className="h-36 md:h-40" />
      <Skeleton
        variant="media"
        className="col-span-2 h-52 md:col-span-3 md:h-64"
      />
      <Skeleton variant="media" className="h-36 md:h-40" />
    </div>
  );
}

export async function ProjectDetail({
  slug,
  searchParams,
}: {
  slug: string;
  searchParams: PageSearchParams;
}) {
  const project = await getProjectDetails(slug);

  return (
    <>
      <PostHogProjectView slug={slug} projectName={project.name} />
      <ProjectJsonLd slug={slug} />
      <div className="flex flex-col place-items-center gap-10">
        <article className="container mx-auto flex size-full flex-col gap-4 sm:flex-row">
          <section className="flex w-full flex-col space-y-4">
            <ViewTransition
              name={`project-title-${slug}`}
              share="text-morph"
              default="none"
            >
              <ProjectTitleHeading className="w-fit max-w-full font-sans text-6xl font-bold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {project.name}
              </ProjectTitleHeading>
            </ViewTransition>
            <p
              data-testid="project-description"
              className="text-4xl text-pretty"
            >
              {project.description}
            </p>
            <ProjectDetailCover
              slug={slug}
              coverImage={project.coverImage}
              name={project.name}
            />
          </section>
          <section className={typesetSectionClassName}>
            <SlideSuspense fallback={<ProjectMdxSkeleton />}>
              <CustomMDX source={project.content} />
            </SlideSuspense>
          </section>
        </article>
        <section
          className={`${GRID_SECTION_CLASS_NAME} project-media-cv`}
          aria-label="Project images"
        >
          <Suspense fallback={<ProjectImageGridSkeleton />}>
            <ImageGridFromSearchParams
              images={project.images}
              searchParams={searchParams}
            />
          </Suspense>
        </section>
      </div>
    </>
  );
}

export function ProjectDetailSkeleton() {
  return (
    <div className="flex flex-col place-items-center gap-10">
      <article className="container mx-auto flex size-full flex-col gap-4 sm:flex-row">
        <section className="flex w-full flex-col space-y-4">
          <ProjectTitleSkeleton />
          <ProjectDescriptionSkeleton />
        </section>
        <section className={typesetSectionClassName}>
          <ProjectMdxSkeleton />
        </section>
      </article>
      <section className={GRID_SECTION_CLASS_NAME}>
        <ProjectImageGridSkeleton />
      </section>
    </div>
  );
}
