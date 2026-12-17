import { MinusIcon, PlusIcon } from "lucide-react";
import Image from "next/image";
import type { CSSProperties } from "react";

import { buttonVariants } from "@/components/ui/button-variants";
import { Skeleton } from "@/components/ui/skeleton";
import { AVATAR_MARKER_ICON_ANCHOR } from "@/lib/site/avatar-marker";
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
  const [anchorX, anchorY] = AVATAR_MARKER_ICON_ANCHOR;
  const anchorStyle = {
    "--map-avatar-anchor-x": `${anchorX}px`,
    "--map-avatar-anchor-y": `${anchorY}px`,
  } as CSSProperties;

  return (
    <div
      className="pointer-events-none absolute top-[calc(50%-var(--map-avatar-anchor-y))] left-[calc(50%-var(--map-avatar-anchor-x))] z-10 size-11"
      aria-hidden
      style={anchorStyle}
      data-map-avatar-slot=""
    >
      <div className="relative grid size-11 place-items-center p-0.5 before:absolute before:inset-0 before:-z-10 before:-rotate-45 before:rounded-teardrop before:border before:border-foreground before:bg-foreground before:content-['']">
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
