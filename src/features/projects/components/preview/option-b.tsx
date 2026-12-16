import { CustomMDX } from "@/features/projects/components/mdx-remote";
import { ImageGrid } from "@/features/projects/components/image-grid";
import { GRID_SECTION_CLASS_NAME } from "@/lib/site/grid";

import {
  featureLead,
  parsePreviewContent,
  splitPreviewImages,
  type PreviewProject,
} from "./preview-content";
import { PreviewCoverMark, PreviewHeroShot } from "./preview-media";
import { PreviewMetaRow } from "./preview-meta";

const proseClassName = "typeset typeset-docs max-w-[37em]";

export function ProjectDetailOptionB({
  project,
}: {
  project: PreviewProject;
}) {
  const { aboutMdx, features } = parsePreviewContent(project.content);
  const { hero } = splitPreviewImages(project.slug, project.images);

  return (
    <article
      className="project-detail-preview flex flex-col gap-12 pb-16"
      data-preview-option="b"
    >
      <header className="relative">
        <div className="sticky top-0 z-20 border-b border-border/80 bg-background/90 px-4 py-3 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
          <div
            className={`${GRID_SECTION_CLASS_NAME} flex flex-wrap items-center gap-x-4 gap-y-2`}
          >
            <h1 className="min-w-0 flex-1 font-sans text-xl font-bold tracking-tight text-balance sm:text-2xl">
              {project.name}
            </h1>
            <PreviewMetaRow project={project} />
          </div>
        </div>

        <div className={`${GRID_SECTION_CLASS_NAME} relative pt-6`}>
          <p className="mb-4 max-w-[40rem] text-lg text-muted-foreground text-pretty sm:text-xl">
            {project.description}
          </p>
          <div className="relative">
            {hero ? (
              <PreviewHeroShot image={hero} priority stage className="w-full" />
            ) : null}
            <div className="pointer-events-none absolute end-3 bottom-3 rounded-md bg-background/80 p-1 shadow-sm backdrop-blur-sm sm:end-4 sm:bottom-4">
              <PreviewCoverMark
                src={project.coverImage}
                name={project.name}
                className="max-w-20 sm:max-w-24"
              />
            </div>
          </div>
        </div>
      </header>

      <section
        className={`${GRID_SECTION_CLASS_NAME} ${proseClassName}`}
        aria-labelledby="preview-about-b"
      >
        <h2
          id="preview-about-b"
          className="font-sans text-2xl font-semibold tracking-tight"
        >
          About
        </h2>
        <CustomMDX source={aboutMdx} />
      </section>

      {features.length > 0 ? (
        <section
          className={`${GRID_SECTION_CLASS_NAME} flex flex-col gap-6`}
          aria-labelledby="preview-features-b"
        >
          <h2
            id="preview-features-b"
            className="font-sans text-2xl font-semibold tracking-tight"
          >
            Features
          </h2>
          <ul className="grid gap-x-8 gap-y-3 md:grid-cols-2">
            {features.map((feature) => {
              const { title, body } = featureLead(feature);
              return (
                <li
                  key={feature}
                  className="border-s-2 border-border ps-3 text-pretty"
                >
                  <span className="font-medium">{title}</span>
                  {body ? (
                    <span className="text-muted-foreground"> — {body}</span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <section
        className={`${GRID_SECTION_CLASS_NAME} project-media-cv`}
        aria-label="Project images"
      >
        <ImageGrid slug={project.slug} images={project.images} />
      </section>
    </article>
  );
}
