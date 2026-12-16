import { ArrowUpRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { PreviewProject } from "./preview-content";

function PreviewStatusBadge({
  status,
  className,
}: {
  status: PreviewProject["status"];
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border border-border px-2 py-0.5 text-xs font-medium tracking-wide text-muted-foreground uppercase",
        className,
      )}
    >
      {status}
    </span>
  );
}

function PreviewProjectLinks({
  links,
  className,
}: {
  links: PreviewProject["links"];
  className?: string;
}) {
  if (links.length === 0) return null;

  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {links.map((link) => (
        <li key={link.url}>
          <Button
            variant="projectLink"
            size="sm"
            render={
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${link.name} (opens in new tab)`}
              />
            }
            nativeButton={false}
          >
            <span className="px-1">{link.name}</span>
            <ArrowUpRightIcon data-icon="inline-end" className="size-4" />
          </Button>
        </li>
      ))}
    </ul>
  );
}

export function PreviewMetaRow({
  project,
  className,
}: {
  project: Pick<PreviewProject, "status" | "links">;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2",
        className,
      )}
    >
      <PreviewStatusBadge status={project.status} />
      <PreviewProjectLinks links={project.links} />
    </div>
  );
}
