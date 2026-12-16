import Link from "next/link";

import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

import {
  PREVIEW_OPTIONS,
  type PreviewOptionId,
} from "./preview-constants";

export function PreviewDevBanner({
  activeOption,
  slug,
}: {
  activeOption?: PreviewOptionId;
  slug: string;
}) {
  return (
    <aside
      className="border-b border-border bg-muted/40 px-4 py-3 text-sm"
      aria-label="Temporary redesign preview"
    >
      <div className="mx-auto flex max-w-300 flex-col gap-3">
        <p className="text-pretty text-muted-foreground">
          <span className="font-medium text-foreground">Temporary preview</span>
          {" — "}
          compare detail directions. Preferred path is{" "}
          <strong className="font-medium text-foreground">
            enriched existing
          </strong>{" "}
          (same structure + badges). Production{" "}
          <Link
            href={`/project/${slug}`}
            className="underline underline-offset-4 hover:text-foreground"
          >
            /project/{slug}
          </Link>{" "}
          now includes the enrichment meta row in this PR.
        </p>
        <nav aria-label="Preview options" className="flex flex-wrap gap-2">
          <Link
            href={{
              pathname: "/dev/project-detail-preview",
              query: { slug },
            }}
            className={cn(
              buttonVariants({
                variant: activeOption ? "outline" : "secondary",
                size: "sm",
              }),
            )}
          >
            Hub
          </Link>
          {PREVIEW_OPTIONS.map((option) => {
            const isActive = option.id === activeOption;
            return (
              <Link
                key={option.id}
                href={{
                  pathname: option.href,
                  query: { slug },
                }}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  buttonVariants({
                    variant: isActive
                      ? "secondary"
                      : option.primary
                        ? "outline"
                        : "ghost",
                    size: "sm",
                  }),
                )}
              >
                {option.label}
              </Link>
            );
          })}
        </nav>
        <p className="text-xs text-muted-foreground">
          Sample project:{" "}
          <code className="font-mono text-xs">{slug}</code>
          {" · "}
          switch with{" "}
          <code className="font-mono text-xs">?slug=taxprofin-client-portal</code>
          {" or "}
          <code className="font-mono text-xs">?slug=racial-survey</code>
        </p>
      </div>
    </aside>
  );
}
