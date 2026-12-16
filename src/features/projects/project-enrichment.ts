import type { SkillIconKey } from "@/lib/icons/stack-icon-keys";

export type ProjectEnrichment = {
  roles: string[];
  stack: { key: SkillIconKey; title: string }[];
  tech: string[];
};

const enrichmentBySlug: Record<string, ProjectEnrichment> = {
  "dump-fun": {
    roles: ["Frontend"],
    stack: [
      { key: "nextjs2", title: "Next.js" },
      { key: "react", title: "React" },
      { key: "typescript", title: "TypeScript" },
      { key: "tailwindcss", title: "Tailwind CSS" },
    ],
    tech: ["Solana"],
  },
  "racial-survey": {
    roles: ["Frontend"],
    stack: [
      { key: "nextjs2", title: "Next.js" },
      { key: "react", title: "React" },
      { key: "typescript", title: "TypeScript" },
      { key: "shadcnui", title: "shadcn/ui" },
    ],
    tech: ["Auth.js", "Django"],
  },
  "taxprofin-client-portal": {
    roles: ["Full-stack"],
    stack: [
      { key: "nextjs2", title: "Next.js" },
      { key: "typescript", title: "TypeScript" },
      { key: "prisma", title: "Prisma" },
      { key: "shadcnui", title: "shadcn/ui" },
      { key: "zod", title: "Zod" },
    ],
    tech: ["Better Auth", "Neon"],
  },
};

export function getProjectEnrichment(slug: string): ProjectEnrichment {
  return (
    enrichmentBySlug[slug] ?? {
      roles: [],
      stack: [],
      tech: [],
    }
  );
}
