import { ArrowUpRightIcon, CircleDotIcon, UserRoundIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getProjectEnrichment } from "@/features/projects/project-enrichment";
import type { ProjectDetails } from "@/lib/content/schemas";
import { SkillStackIcon } from "@/lib/icons/SkillStackIcon";
import { cn } from "@/lib/utils";

function MetaGroup({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export function ProjectDetailMeta({
  project,
  className,
}: {
  project: Pick<ProjectDetails, "slug" | "status" | "links">;
  className?: string;
}) {
  const enrichment = getProjectEnrichment(project.slug);
  const hasLinks = project.links.length > 0;
  const hasRoles = enrichment.roles.length > 0;
  const hasStack =
    enrichment.stack.length > 0 || enrichment.tech.length > 0;

  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-b border-border pb-4",
        className,
      )}
      data-testid="project-detail-meta"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">
          <CircleDotIcon
            aria-hidden
            data-icon="inline-start"
            className="size-3.5 text-muted-foreground"
          />
          {project.status}
        </Badge>
        {hasRoles
          ? enrichment.roles.map((role) => (
              <Badge key={role} variant="secondary">
                <UserRoundIcon
                  aria-hidden
                  data-icon="inline-start"
                  className="size-3.5"
                />
                {role}
              </Badge>
            ))
          : null}
        {hasLinks
          ? project.links.map((link) => (
              <Button
                key={link.url}
                variant="projectLink"
                size="xs"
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
                <span>{link.name}</span>
                <ArrowUpRightIcon
                  aria-hidden
                  data-icon="inline-end"
                  className="size-3.5"
                />
              </Button>
            ))
          : null}
      </div>

      {hasStack ? (
        <MetaGroup label="Stack">
          {enrichment.stack.map((item) => (
            <Badge key={item.key} variant="outline" title={item.title}>
              <SkillStackIcon name={item.key} className="size-3.5" />
              <span>{item.title}</span>
            </Badge>
          ))}
          {enrichment.tech.map((label) => (
            <Badge key={label} variant="secondary">
              {label}
            </Badge>
          ))}
        </MetaGroup>
      ) : null}
    </div>
  );
}
