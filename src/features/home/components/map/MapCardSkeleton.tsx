import { MinusIcon, PlusIcon } from "lucide-react";
import Image from "next/image";

import { buttonVariants } from "@/components/ui/button-variants";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import face1 from "../../../../../public/face-1.webp";

function InertZoomChrome() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-between px-2 pb-2"
      aria-hidden
    >
      <span
        className={cn(
          buttonVariants({ variant: "projectLink", size: "icon-lg" }),
          "inline-flex",
        )}
      >
        <MinusIcon className="size-6" />
      </span>
      <span
        className={cn(
          buttonVariants({ variant: "projectLink", size: "icon-lg" }),
          "inline-flex",
        )}
      >
        <PlusIcon className="size-6" />
      </span>
    </div>
  );
}

function DecorativeAvatar() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 grid place-items-center"
      aria-hidden
    >
      <div className="relative grid size-11 place-items-center p-0.5">
        <div className="absolute inset-0 -rotate-45 rounded-teardrop border border-foreground bg-foreground" />
        <Image
          src={face1}
          alt=""
          width={40}
          height={40}
          className="relative z-10 size-10 rounded-full object-cover"
          draggable={false}
        />
      </div>
    </div>
  );
}

export function MapCardSkeleton() {
  return (
    <div className="relative isolate size-full overflow-hidden">
      <Skeleton className="absolute inset-0 size-full" />
      <DecorativeAvatar />
      <InertZoomChrome />
    </div>
  );
}
