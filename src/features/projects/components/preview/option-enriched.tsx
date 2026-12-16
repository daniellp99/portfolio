import { ViewTransition } from "react";

import { SlideSuspense } from "@/components/SlideSuspense";
import { CustomMDX } from "@/features/projects/components/mdx-remote";
import { ImageGrid } from "@/features/projects/components/image-grid";
import { ProjectDetailCover } from "@/features/projects/components/project-cover";
import { ProjectDetailMeta } from "@/features/projects/components/project-detail-meta";
import { ProjectTitleHeading } from "@/features/projects/components/project-title-heading";
import { GRID_SECTION_CLASS_NAME } from "@/lib/site/grid";

import type { PreviewProject } from "./preview-content";

const typesetSectionClassName = "typeset typeset-docs max-w-[37em] size-full";

export function ProjectDetailOptionEnriched({
  project,
}: {
  project: PreviewProject;
}) {
  return (
    <div
      className="flex flex-col place-items-center gap-10 pb-16"
      data-preview-option="enriched"
    >
      <article className="container mx-auto flex size-full flex-col gap-4 sm:flex-row">
        <section className="flex w-full flex-col space-y-4">
          <ProjectDetailMeta project={project} />
          <ViewTransition
            name={`preview-project-title-${project.slug}`}
            share="text-morph"
            default="none"
          >
            <ProjectTitleHeading className="w-fit max-w-full font-sans text-6xl font-bold tracking-tight text-balance outline-none focus-visible:ring-2 focus-visible:ring-ring">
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
            slug={`preview-${project.slug}`}
            coverImage={project.coverImage}
            name={project.name}
          />
        </section>
        <section className={typesetSectionClassName}>
          <SlideSuspense fallback={null}>
            <CustomMDX source={project.content} />
          </SlideSuspense>
        </section>
      </article>
      <section
        className={`${GRID_SECTION_CLASS_NAME} project-media-cv`}
        aria-label="Project images"
      >
        <SlideSuspense fallback={null}>
          <ImageGrid slug={project.slug} images={project.images} />
        </SlideSuspense>
      </section>
    </div>
  );
}
