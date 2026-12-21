import { headers } from "next/headers";
import { navigation } from "next/cache";
import Image from "next/image";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { SlideSuspense } from "@/components/SlideSuspense";
import { GridContainer } from "@/features/home/components/grid-container";
import { getLayouts } from "@/features/home/home-queries";
import type { Images } from "@/lib/content/display";
import { IMAGE_GRID_LAYOUT_MODE } from "@/lib/site/constants";
import { imageSrcsFromImages } from "@/lib/site/grid";
import { imageGridCardSizes } from "@/lib/site/image-sizes";
import {
  projectSearchParamsCache,
  type PageSearchParams,
} from "@/lib/site/url-state";
import { gridInitialWidthFromHeaders } from "@/lib/site/viewport-from-headers";

function ImageGridSkeleton({
  images,
  ssrInitialWidth,
}: {
  images: Images;
  ssrInitialWidth: number;
}) {
  const imageSrcs = imageSrcsFromImages(images);
  const layoutPreset = projectSearchParamsCache.get("gridLayout");
  const layouts = getLayouts({
    mode: IMAGE_GRID_LAYOUT_MODE,
    images,
    layoutPreset,
  });

  return (
    <GridContainer
      layouts={layouts}
      mode={IMAGE_GRID_LAYOUT_MODE}
      ssrInitialWidth={ssrInitialWidth}
      interactive={false}
      persistOptions={{
        mode: IMAGE_GRID_LAYOUT_MODE,
        itemIds: imageSrcs,
      }}
    >
      {images.map((image) => (
        <Card
          key={image.src}
          variant="item"
          className="relative flex size-full items-center overflow-hidden"
        >
          <Skeleton variant="media" className="size-full" />
        </Card>
      ))}
    </GridContainer>
  );
}

async function ImageGrid({
  images,
  ssrInitialWidth,
}: {
  images: Images;
  ssrInitialWidth: number;
}) {
  await navigation();
  const layoutPreset = projectSearchParamsCache.get("gridLayout");
  const imageSrcs = imageSrcsFromImages(images);

  const layouts = getLayouts({
    mode: IMAGE_GRID_LAYOUT_MODE,
    images,
    layoutPreset,
  });

  return (
    <GridContainer
      layouts={layouts}
      mode={IMAGE_GRID_LAYOUT_MODE}
      ssrInitialWidth={ssrInitialWidth}
      persistOptions={{
        mode: IMAGE_GRID_LAYOUT_MODE,
        itemIds: imageSrcs,
      }}
    >
      {images.map((image) => (
        <Card
          key={image.src}
          variant="item"
          className="relative flex size-full items-center overflow-hidden"
        >
          <Image
            src={`/${image.src}`}
            alt={image.alt}
            fill
            sizes={imageGridCardSizes(image.width)}
            quality={92}
            className="rounded-lg object-cover"
          />
        </Card>
      ))}
    </GridContainer>
  );
}

export async function ImageGridFromSearchParams({
  images,
  searchParams,
}: {
  images: Images;
  searchParams: PageSearchParams;
}) {
  const [, headerList] = await Promise.all([
    projectSearchParamsCache.parse(searchParams),
    headers(),
  ]);
  const ssrInitialWidth = gridInitialWidthFromHeaders(headerList);

  return (
    <SlideSuspense
      fallback={
        <ImageGridSkeleton images={images} ssrInitialWidth={ssrInitialWidth} />
      }
    >
      <ImageGrid images={images} ssrInitialWidth={ssrInitialWidth} />
    </SlideSuspense>
  );
}
