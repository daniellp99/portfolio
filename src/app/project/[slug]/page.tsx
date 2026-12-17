import { Metadata } from "next";

import DirectionalTransition from "@/components/DirectionalTransition";
import { SlideSuspense } from "@/components/SlideSuspense";
import { NavBar } from "@/components/nav-bar";
import { getOwnerData } from "@/features/owner/owner-queries";
import {
  ProjectDetail,
  ProjectDetailSkeleton,
} from "@/features/projects/components/project-detail";
import {
  getProjectDetails,
  getProjectSlugs,
} from "@/features/projects/projects-queries";
import { buildProjectPageMetadata } from "@/lib/site/metadata";
import { projectSearchParamsCache } from "@/lib/site/url-state";

type PageSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

export const ensureStatic = "prefetch";

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const project = await getProjectDetails(params.slug);
  const ownerData = getOwnerData();

  return buildProjectPageMetadata({
    slug: params.slug,
    projectName: project.name,
    projectDescription: project.description,
    owner: ownerData,
  });
}

export async function generateStaticParams() {
  const slugs = await getProjectSlugs();

  return [...slugs.map((slug) => ({ slug: slug }))];
}

async function ProjectContent({
  params,
  searchParams,
  contactEmail,
}: {
  params: Promise<{ slug: string }>;
  searchParams: PageSearchParams;
  contactEmail: string;
}) {
  await projectSearchParamsCache.parse(searchParams);
  const { slug } = await params;

  return (
    <>
      <NavBar contactEmail={contactEmail}>{null}</NavBar>
      <ProjectDetail slug={slug} />
    </>
  );
}

export default function ProjectPage(props: {
  params: Promise<{ slug: string }>;
  searchParams: PageSearchParams;
}) {
  const contactEmail = getOwnerData().email;

  return (
    <DirectionalTransition>
      <SlideSuspense
        fallback={
          <>
            <NavBar contactEmail={contactEmail}>{null}</NavBar>
            <ProjectDetailSkeleton />
          </>
        }
      >
        <ProjectContent
          params={props.params}
          searchParams={props.searchParams}
          contactEmail={contactEmail}
        />
      </SlideSuspense>
    </DirectionalTransition>
  );
}
