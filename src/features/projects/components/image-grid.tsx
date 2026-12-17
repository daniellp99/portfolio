import { headers } from "next/headers";
import { navigation } from "next/cache";
import Image from "next/image";

import { Card } from "@/components/ui/card";

import { GridContainer } from "@/features/home/components/grid-container";
import { getLayouts } from "@/features/home/home-queries";
import { imageSrcsFromImages } from "@/lib/site/grid";
import type { Images } from "@/lib/content/display";
import { IMAGE_GRID_LAYOUT_MODE } from "@/lib/site/constants";
import { imageGridCardSizes } from "@/lib/site/image-sizes";
import { loadProjectSearchParams } from "@/lib/site/url-state";
import { gridInitialWidthFromHeaders } from "@/lib/site/viewport-from-headers";

export async function ImageGrid({
  images,
  searchParams,
}: {
  slug: string | undefined;
  images: Images;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await navigation();
  const [headerList, { gridLayout: layoutPreset }] = await Promise.all([
    headers(),
    loadProjectSearchParams(searchParams),
  ]);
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
      ssrInitialWidth={gridInitialWidthFromHeaders(headerList)}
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
