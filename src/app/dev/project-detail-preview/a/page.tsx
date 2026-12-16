import { SlideSuspense } from "@/components/SlideSuspense";
import { ProjectDetailSkeleton } from "@/features/projects/components/project-detail";
import { ProjectDetailPreviewPage } from "@/features/projects/components/preview/preview-page";

export default function ProjectDetailPreviewAPage(props: {
  searchParams: Promise<{ slug?: string }>;
}) {
  return (
    <SlideSuspense fallback={<ProjectDetailSkeleton />}>
      {props.searchParams.then(({ slug }) => (
        <ProjectDetailPreviewPage option="a" slugParam={slug} />
      ))}
    </SlideSuspense>
  );
}
