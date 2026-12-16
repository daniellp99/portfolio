import Link from "next/link";

import { getProjectDetails } from "@/features/projects/projects-queries";

import { ProjectDetailOptionA } from "./option-a";
import { ProjectDetailOptionB } from "./option-b";
import { ProjectDetailOptionEnriched } from "./option-enriched";
import {
  PREVIEW_ACCENTS,
  PREVIEW_OPTIONS,
  type PreviewOptionId,
} from "./preview-constants";
import { resolvePreviewSlug } from "./preview-content";
import { PreviewDevBanner } from "./preview-shell";

export async function ProjectDetailPreviewPage({
  option,
  slugParam,
}: {
  option: PreviewOptionId;
  slugParam?: string;
}) {
  const slug = resolvePreviewSlug(slugParam);
  const project = await getProjectDetails(slug);
  const accentColor = PREVIEW_ACCENTS[slug];

  return (
    <div className="flex flex-col gap-8">
      <PreviewDevBanner activeOption={option} slug={slug} />
      {option === "enriched" ? (
        <ProjectDetailOptionEnriched project={project} />
      ) : null}
      {option === "a" ? <ProjectDetailOptionA project={project} /> : null}
      {option === "b" ? <ProjectDetailOptionB project={project} /> : null}
      {option === "a-c" ? (
        <ProjectDetailOptionA project={project} accentColor={accentColor} />
      ) : null}
    </div>
  );
}

export async function ProjectDetailPreviewHub({
  slugParam,
}: {
  slugParam?: string;
}) {
  const slug = resolvePreviewSlug(slugParam);
  const project = await getProjectDetails(slug);
  const primary = PREVIEW_OPTIONS.filter((option) => option.primary);
  const archived = PREVIEW_OPTIONS.filter((option) => !option.primary);

  return (
    <div className="flex flex-col gap-8 pb-16">
      <PreviewDevBanner slug={slug} />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4">
        <header className="space-y-3">
          <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
            Dev only
          </p>
          <h1 className="font-sans text-4xl font-bold tracking-tight text-balance">
            Project detail previews
          </h1>
          <p className="text-lg text-muted-foreground text-pretty">
            Preferred direction: keep the current two-column detail and enrich
            it with status, links, roles, and stack badges (sample:{" "}
            <strong className="font-medium text-foreground">{project.name}</strong>
            ). A/B/A+C remain as earlier explorations only — not production
            candidates.
          </p>
        </header>

        <section className="space-y-3" aria-labelledby="preview-preferred">
          <h2
            id="preview-preferred"
            className="font-sans text-lg font-semibold tracking-tight"
          >
            Preferred
          </h2>
          <ul className="grid gap-4">
            {primary.map((option) => (
              <li key={option.id}>
                <Link
                  href={{
                    pathname: option.href,
                    query: { slug },
                  }}
                  className="block rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <p className="font-semibold">{option.label}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {option.summary}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3" aria-labelledby="preview-archived">
          <h2
            id="preview-archived"
            className="font-sans text-lg font-semibold tracking-tight"
          >
            Earlier explorations
          </h2>
          <ul className="grid gap-4 sm:grid-cols-3">
            {archived.map((option) => (
              <li key={option.id}>
                <Link
                  href={{
                    pathname: option.href,
                    query: { slug },
                  }}
                  className="block rounded-lg border border-dashed border-border bg-card/60 p-4 transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <p className="font-semibold">{option.label}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {option.summary}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
