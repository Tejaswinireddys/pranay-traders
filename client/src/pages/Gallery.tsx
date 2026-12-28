import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import type { GalleryItem } from "@shared/schema";
import { HAS_API } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { Photo } from "@/components/Photo";
import { PHOTOS, type PhotoData } from "@/lib/photos";
import { X, ChevronLeft, ChevronRight, Volume2 } from "lucide-react";

// Balanced 6-card (3x2) showcase grid of charcoal stock and yard work.
const DEFAULTS = [
  {
    img: PHOTOS.prodIndustrial,
    caption: "Export-grade dense cylindrical hardwood charcoal",
    category: "Export Grade",
  },
  {
    img: PHOTOS.yardPile,
    caption: "Hardwood lump charcoal spread on jute in the yard",
    category: "Lump Charcoal",
  },
  {
    img: PHOTOS.yardSackEmptied,
    caption: "A sack emptied out so the pieces can be checked",
    category: "Yard Check",
  },
  {
    img: PHOTOS.yardSacksFilled,
    caption: "Filled jute sacks lined up in the yard",
    category: "Yard Stock",
  },
  {
    img: PHOTOS.yardSacksOpen,
    caption: "Jute sacks filled with hardwood charcoal",
    category: "Packaging",
  },
  {
    img: PHOTOS.galWood,
    caption: "Seasoned hardwood timber raw material",
    category: "Raw Material",
  },
];

// Silent clips filmed in the yard.
const YARD_CLIPS = [
  {
    src: "/media/yard-open-sacks.mp4",
    photo: PHOTOS.yardSacksOpen,
    title: "Open sacks, up close",
    desc: "A walk past filled jute sacks, showing the size and shape of the pieces inside.",
  },
  {
    src: "/media/yard-sack-emptied.mp4",
    photo: PHOTOS.yardSackEmptied,
    title: "One sack, emptied out",
    desc: "A full sack tipped onto a sheet so every piece can be seen, not only the top layer.",
  },
];

const largest = (photo: PhotoData) => photo.files[photo.files.length - 1][1];

/** Our own photos show a blurred preview first. Uploaded ones pulse instead. */
function TileImage({
  src,
  alt,
  lazy,
}: {
  src: string | PhotoData;
  alt: string;
  lazy: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  if (typeof src !== "string") {
    return (
      <Photo
        photo={src}
        alt={alt}
        loading={lazy ? "lazy" : "eager"}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="relative h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
    );
  }
  return (
    <>
      {!loaded && <Skeleton className="absolute inset-0 rounded-none" />}
      <img
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`relative h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </>
  );
}

export default function Gallery() {
  const { data, isLoading } = useQuery<GalleryItem[]>({
    queryKey: ["/api/gallery"],
    retry: false,
    enabled: HAS_API,
  });
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const uploaded = Array.isArray(data) ? data : [];
  const items =
    uploaded.length > 0
      ? uploaded.map((g) => ({
          img: g.imageUrl,
          caption: g.caption,
          category: g.category,
        }))
      : DEFAULTS;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight")
        setLightboxIdx((i) => (i === null ? null : (i + 1) % items.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + items.length) % items.length,
        );
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, items.length]);

  const activeItem = lightboxIdx !== null ? items[lightboxIdx] : null;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-border bg-black">
        <Photo
          photo={PHOTOS.yardPile}
          screen
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/25" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <span className="text-sm font-bold uppercase tracking-wider text-primary">
            Operations &amp; Stock Gallery
          </span>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Our charcoal stock, grading &amp; handling
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/85">
            Charcoal grades, filled sacks and yard checks from our Andhra
            Pradesh supply network.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/3] w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, i) => (
              <button
                key={i}
                onClick={() => setLightboxIdx(i)}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-card-border bg-muted/20 text-left hover-elevate"
                data-testid={`gallery-item-${i}`}
              >
                <TileImage
                  src={item.img}
                  alt={item.caption || "Charcoal gallery image"}
                  lazy={i > 0}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-4 pt-12">
                  {item.category && (
                    <span className="text-[0.68rem] font-bold uppercase tracking-wider text-primary">
                      {item.category}
                    </span>
                  )}
                  {item.caption && (
                    <p className="mt-0.5 text-sm font-semibold text-white">
                      {item.caption}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* REAL YARD STOCK INSPECTION VIDEO */}
        <div className="mt-16 rounded-2xl border border-card-border bg-card p-6 sm:p-8">
          <div className="grid items-center gap-8 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                <Volume2 className="h-3.5 w-3.5" /> Unedited Yard Check
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-foreground">
                Live Bag-Dump &amp; Density Check
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Unmute the clip to hear the crisp metallic clink of fully
                carbonized, high-density hardwood logs pouring out of the sack,
                a field test experienced charcoal buyers look for.
              </p>
            </div>
            <div className="flex justify-center lg:col-span-3">
              <video
                src="/media/charcoal-inspection-clip.mp4"
                poster={largest(PHOTOS.prodIndustrial)}
                controls
                playsInline
                preload="metadata"
                className="max-h-[420px] w-full max-w-md rounded-xl border border-border bg-black object-contain shadow-md"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {YARD_CLIPS.map((clip) => (
            <figure
              key={clip.src}
              className="overflow-hidden rounded-xl border border-card-border bg-card"
            >
              <video
                src={clip.src}
                poster={largest(clip.photo)}
                aria-label={clip.title}
                controls
                muted
                playsInline
                preload="none"
                className="aspect-video w-full bg-black object-cover"
              />
              <figcaption className="p-5">
                <h3 className="font-display text-lg font-bold text-foreground">
                  {clip.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {clip.desc}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* LIGHTBOX WITH PREV / NEXT & CAPTIONS */}
      {activeItem && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/92 p-4"
          onClick={() => setLightboxIdx(null)}
          data-testid="gallery-lightbox"
        >
          <button
            onClick={() => setLightboxIdx(null)}
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>

          {items.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx(
                    (lightboxIdx - 1 + items.length) % items.length,
                  );
                }}
                className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % items.length);
                }}
                className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Next image"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <img
            src={
              typeof activeItem.img === "string"
                ? activeItem.img
                : largest(activeItem.img)
            }
            alt={activeItem.caption || "Enlarged gallery image"}
            className="max-h-[80vh] max-w-[90vw] rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <div
            className="mt-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            {activeItem.category && (
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                {activeItem.category} · {lightboxIdx + 1} / {items.length}
              </p>
            )}
            {activeItem.caption && (
              <p className="mt-1 text-sm font-medium text-white">
                {activeItem.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
