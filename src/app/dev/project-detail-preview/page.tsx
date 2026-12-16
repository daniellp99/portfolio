import { SlideSuspense } from "@/components/SlideSuspense";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectDetailPreviewHub } from "@/features/projects/components/preview/preview-page";

function HubSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-12 w-3/4" />
      <Skeleton className="h-20 w-full" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
}

export default function ProjectDetailPreviewHubPage(props: {
  searchParams: Promise<{ slug?: string }>;
}) {
  return (
    <SlideSuspense fallback={<HubSkeleton />}>
      {props.searchParams.then(({ slug }) => (
        <ProjectDetailPreviewHub slugParam={slug} />
      ))}
    </SlideSuspense>
  );
}
