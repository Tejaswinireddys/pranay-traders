import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import type { GalleryItem } from "@shared/schema";
import { HAS_API } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { X, ChevronLeft, ChevronRight, Volume2 } from "lucide-react";
import galWarehouse from "@/assets/gal_warehouse.jpg";
import galPacking from "@/assets/gal_packing.jpg";
import galWood from "@/assets/gal_wood.jpg";
import galQuality from "@/assets/gal_quality.jpg";
import prodWood from "@/assets/prod_wood.jpg";
import prodIndustrial from "@/assets/prod_industrial.jpg";

// Balanced 6-card (3x2) showcase grid featuring real cropped charcoal stock & operations.
const DEFAULTS = [
  {
    img: prodIndustrial,
    caption: "Export-grade dense cylindrical hardwood charcoal",
    category: "Export Grade",
  },
  {
    img: prodWood,
    caption: "Screened natural hardwood lump charcoal",
    category: "Lump Charcoal",
  },
  {
    img: galQuality,
    caption: "Pre-dispatch batch grading and moisture check",
    category: "Quality Control",
  },
  {
    img: galWarehouse,
    caption: "Dry warehouse storage for bulk dispatch",
    category: "Warehouse",
  },
  {
    img: galPacking,
    caption: "Weighing and packing into heavy-duty woven sacks",
    category: "Packaging",
  },
  {
    img: galWood,
    caption: "Seasoned hardwood timber raw material",
    category: "Raw Material",
  },
];

/** Pulses until the photo has loaded, then fades it in. */
function TileImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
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
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <span className="text-sm font-bold uppercase tracking-wider text-primary">
            Operations &amp; Stock Gallery
          </span>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Our charcoal stock, grading &amp; handling
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Real stock close-ups, batch inspection, and packaging operations
            from our Andhra Pradesh supply network.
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
                carbonized, high-density hardwood logs pouring out with minimal
                dust—a reliable field test experienced charcoal buyers look for.
              </p>
            </div>
            <div className="flex justify-center lg:col-span-3">
              <video
                src="/media/charcoal-inspection-clip.mp4"
                poster={prodIndustrial}
                controls
                playsInline
                preload="metadata"
                className="max-h-[420px] w-full max-w-md rounded-xl border border-border bg-black object-contain shadow-md"
              />
            </div>
          </div>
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
            src={activeItem.img}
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
