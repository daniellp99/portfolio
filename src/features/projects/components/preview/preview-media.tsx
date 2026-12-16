import Image from "next/image";

import type { Images } from "@/lib/content/display";
import { GRID_SECTION_CLASS_NAME } from "@/lib/site/grid";
import { cn } from "@/lib/utils";

import { projectImageSrc } from "./preview-content";

function aspectClass(width: number, height: number) {
  if (width === height) return "aspect-square";
  if (width === 3 && height === 2) return "aspect-3/2";
  if (width === 2 && height === 1) return "aspect-2/1";
  if (width === 1 && height === 2) return "aspect-1/2";
  if (width > height) return "aspect-video";
  return "aspect-[3/4]";
}

export function PreviewCoverMark({
  src,
  name,
  className,
  priority = false,
}: {
  src: string;
  name: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative aspect-square w-full max-w-28 shrink-0 sm:max-w-32",
        className,
      )}
    >
      <Image
        className="rounded-lg object-scale-down object-center"
        alt={`${name} cover mark`}
        src={projectImageSrc(src)}
        fill
        sizes="8rem"
        priority={priority}
        fetchPriority={priority ? "high" : undefined}
      />
    </div>
  );
}

export function PreviewHeroShot({
  image,
  priority = true,
  className,
  stage = false,
}: {
  image: Images[number];
  priority?: boolean;
  className?: string;
  stage?: boolean;
}) {
  return (
    <figure
      className={cn(
        "relative w-full overflow-hidden rounded-lg bg-muted/30",
        aspectClass(image.width, image.height),
        stage &&
          "transition-transform duration-300 ease-out motion-safe:hover:scale-[1.01] motion-reduce:transition-none",
        className,
      )}
    >
      <Image
        className="object-cover object-top"
        alt={image.alt}
        src={projectImageSrc(image.src)}
        fill
        sizes={
          stage
            ? "(max-width: 767px) 100vw, (max-width: 1199px) 800px, 1200px"
            : "(max-width: 767px) 100vw, (max-width: 1199px) 720px, 960px"
        }
        priority={priority}
        fetchPriority={priority ? "high" : undefined}
        quality={90}
      />
      <figcaption className="sr-only">{image.alt}</figcaption>
    </figure>
  );
}

export function PreviewFeatureFigure({
  image,
  caption,
  className,
}: {
  image: Images[number];
  caption?: string;
  className?: string;
}) {
  return (
    <figure className={cn("min-w-0", className)}>
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-lg bg-muted/30",
          aspectClass(image.width, image.height),
        )}
      >
        <Image
          className="object-cover object-top"
          alt={image.alt}
          src={projectImageSrc(image.src)}
          fill
          sizes="(max-width: 767px) 100vw, 420px"
          loading="lazy"
          quality={88}
        />
      </div>
      {(caption || image.alt) && (
        <figcaption className="mt-2 text-sm text-muted-foreground text-pretty">
          {caption || image.alt}
        </figcaption>
      )}
    </figure>
  );
}

export function PreviewMosaic({
  images,
  className,
}: {
  images: Images;
  className?: string;
}) {
  if (images.length === 0) return null;

  return (
    <section
      className={cn(
        GRID_SECTION_CLASS_NAME,
        "project-media-cv grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4",
        className,
      )}
      aria-label="Project images"
    >
      {images.map((image) => {
        const wide = image.width >= 2;
        const tall = image.height >= 2 && !wide;
        return (
          <div
            key={image.src}
            className={cn(
              "relative overflow-hidden rounded-lg bg-muted/30",
              wide ? "col-span-2" : "col-span-1",
              tall && "row-span-2 min-h-52",
              !wide && image.height === 1 && "min-h-36",
              wide && "min-h-44 md:min-h-56",
              !tall && aspectClass(image.width, image.height),
            )}
          >
            <Image
              className="object-cover"
              alt={image.alt}
              src={projectImageSrc(image.src)}
              fill
              sizes={
                wide
                  ? "(max-width: 767px) 100vw, 50vw"
                  : "(max-width: 767px) 50vw, 25vw"
              }
              loading="lazy"
              quality={86}
            />
          </div>
        );
      })}
    </section>
  );
}
