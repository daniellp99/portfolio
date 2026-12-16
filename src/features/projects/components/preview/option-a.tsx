import type { CSSProperties } from "react";

import { CustomMDX } from "@/features/projects/components/mdx-remote";
import { GRID_SECTION_CLASS_NAME } from "@/lib/site/grid";
import { cn } from "@/lib/utils";

import {
  featureLead,
  parsePreviewContent,
  splitPreviewImages,
  type PreviewProject,
} from "./preview-content";
import {
  PreviewCoverMark,
  PreviewFeatureFigure,
  PreviewHeroShot,
  PreviewMosaic,
} from "./preview-media";
import { PreviewMetaRow } from "./preview-meta";

const proseClassName = "typeset typeset-docs max-w-[37em]";

export function ProjectDetailOptionA({
  project,
  accentColor,
}: {
  project: PreviewProject;
  accentColor?: string;
}) {
  const accent = Boolean(accentColor);
  const { aboutMdx, features } = parsePreviewContent(project.content);
  const { hero, pairs, remainder } = splitPreviewImages(
    project.slug,
    project.images,
  );

  const pairedCount = Math.min(features.length, pairs.length);
  const pairedFeatures = features.slice(0, pairedCount);
  const overflowFeatures = features.slice(pairedCount);

  return (
    <article
      className={cn(
        "project-detail-preview flex flex-col gap-12 pb-16",
        accent && "project-detail-preview--accent",
      )}
      style={
        accentColor
          ? ({ "--project-accent": accentColor } as CSSProperties)
          : undefined
      }
      data-preview-option={accent ? "a-c" : "a"}
    >
      <header className={`${GRID_SECTION_CLASS_NAME} flex flex-col gap-6`}>
        <PreviewMetaRow project={project} />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
          <div className="min-w-0 flex-1 space-y-3">
            <h1 className="max-w-[18ch] font-sans text-5xl font-bold tracking-tight text-balance sm:text-6xl">
              {project.name}
            </h1>
            <p className="max-w-[40rem] text-xl text-muted-foreground text-pretty sm:text-2xl">
              {project.description}
            </p>
          </div>
          <PreviewCoverMark
            src={project.coverImage}
            name={project.name}
            className="self-start"
          />
        </div>
        {hero ? <PreviewHeroShot image={hero} priority /> : null}
      </header>

      <section
        className={`${GRID_SECTION_CLASS_NAME} ${proseClassName}`}
        aria-labelledby="preview-about"
      >
        <h2
          id="preview-about"
          className="font-sans text-2xl font-semibold tracking-tight"
        >
          About
        </h2>
        <CustomMDX source={aboutMdx} />
      </section>

      {(pairedFeatures.length > 0 || overflowFeatures.length > 0) && (
        <section
          className={`${GRID_SECTION_CLASS_NAME} flex flex-col gap-10`}
          aria-labelledby="preview-features"
        >
          <h2
            id="preview-features"
            className="font-sans text-2xl font-semibold tracking-tight"
          >
            Features
          </h2>
          <ol className="flex flex-col gap-10">
            {pairedFeatures.map((feature, index) => {
              const { title, body } = featureLead(feature);
              const image = pairs[index];
              return (
                <li
                  key={feature}
                  className="project-preview-reveal project-preview-accent-rule grid gap-6 border-t border-border pt-8 md:grid-cols-2 md:items-center md:gap-10"
                >
                  <div className="min-w-0 space-y-2">
                    <p
                      className={cn(
                        "font-mono text-sm tabular-nums text-muted-foreground",
                        accent && "project-preview-accent-text",
                      )}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3 className="text-lg font-semibold tracking-tight text-balance">
                      {title}
                    </h3>
                    {body ? (
                      <p className="text-muted-foreground text-pretty">{body}</p>
                    ) : null}
                  </div>
                  {image ? (
                    <PreviewFeatureFigure image={image} caption={image.alt} />
                  ) : null}
                </li>
              );
            })}
          </ol>
          {overflowFeatures.length > 0 ? (
            <ul className="space-y-3 border-t border-border pt-6">
              {overflowFeatures.map((feature) => {
                const { title, body } = featureLead(feature);
                return (
                  <li key={feature} className="text-pretty">
                    <span className="font-medium">{title}</span>
                    {body ? (
                      <span className="text-muted-foreground"> — {body}</span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : null}
        </section>
      )}

      <PreviewMosaic images={remainder} />
    </article>
  );
}
