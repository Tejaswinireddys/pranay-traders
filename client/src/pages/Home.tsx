import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { EmberCanvas } from "@/components/motion/EmberCanvas";
import { BurnStage } from "@/components/motion/BurnStage";
import { SackPour } from "@/components/motion/SackPour";
import { useReducedMotion } from "@/components/motion/scroll";
import { BUSINESS, whatsappLink } from "@/lib/business";
import { GRADES, BAG_WEIGHTS, MINIMUM_ORDER } from "@/lib/grades";
import { ArrowRight, Pause, Play } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { PHOTOS } from "@/lib/photos";
import { Photo, screenSrc } from "@/components/Photo";

const PRODUCTS = [
  {
    id: GRADES.lump.id,
    title: GRADES.lump.name,
    desc: "Dense natural hardwood lump charcoal with strong carbonization, steady heat output, and low ash residue.",
    img: PHOTOS.prodWood,
  },
  {
    id: GRADES.cylindrical.id,
    title: GRADES.cylindrical.name,
    desc: "Thick, screened hardwood logs with minimal dust and crisp metallic density for bulk contracts.",
    img: PHOTOS.prodIndustrial,
  },
  {
    id: GRADES.bbq.id,
    title: GRADES.bbq.name,
    desc: "Long-burning, low-spark charcoal graded for tandoor kitchens, steakhouses, hotels, and commercial grills.",
    img: PHOTOS.prodBbq,
  },
  {
    id: GRADES.bags.id,
    title: GRADES.bags.name,
    desc: `Packed in heavy-duty PP woven, jute, or Kraft paper bags of ${BAG_WEIGHTS}, with private-label options.`,
    img: PHOTOS.yardSacksOpenWide,
  },
];

const FACTS = [
  { label: "Origin", value: "Andhra Pradesh, India" },
  { label: "Delivery", value: "From one truckload, pan-India" },
  { label: "Quality", value: "Screened & weighbridge verified" },
];

const STEPS = [
  {
    title: "Hardwood in",
    desc: "Dense, seasoned hardwood sourced directly from Andhra Pradesh yards without chemical binders or fillers.",
    img: PHOTOS.galWood,
    alt: "Stacked hardwood logs at a timber yard",
  },
  {
    title: "Charcoal out",
    desc: "Sacks are emptied out in the yard so pieces can be checked for metallic ring, clean fracture, and unburnt wood.",
    img: PHOTOS.yardSackEmptied,
    alt: "Two workers emptying a jute sack of charcoal onto a sheet in the yard",
  },
  {
    title: "Screened and bagged",
    desc: "Lumps are size-graded and sieved to keep dust and fines low before bagging.",
    img: PHOTOS.yardSacksOpen,
    alt: "Open jute sacks filled with hardwood charcoal",
  },
  {
    title: "Weighed and loaded",
    desc: "Stock is moisture-checked, weighed on calibrated scales, and loaded cleanly into trucks. The truck varies from load to load.",
    img: PHOTOS.galTruck,
    alt: "Workers loading charcoal sacks onto a truck",
  },
];

const WHY = [
  {
    title: "Batch-level grading",
    desc: "Every dispatch is inspected for lump size, moisture, and fines before the load leaves the yard.",
  },
  {
    title: "Pan-India logistics",
    desc: "Direct road dispatch across India.",
  },
  {
    title: "Direct yard pricing",
    desc: "Transparent rates without broker layers, for wholesalers and bulk buyers alike.",
  },
  {
    title: "Built for repeat contracts",
    desc: "Consistent sizing and dependable monthly schedules so kitchens, warehouses and retail lines never run dry.",
  },
];

function Hero() {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);

  return (
    <section className="relative isolate flex min-h-[calc(100svh-4rem)] lg:min-h-[calc(100svh-5rem)] flex-col overflow-hidden bg-[#090706] text-white">
      <Photo
        photo={PHOTOS.hero}
        screen
        alt="Hardwood charcoal glowing in a bed of embers"
        className="absolute inset-x-0 bottom-0 h-[66%] w-full object-cover md:h-full"
      />
      {!reduced && <EmberCanvas src={screenSrc(PHOTOS.hero)} paused={paused} />}
      <div className="absolute inset-0 bg-gradient-to-b from-[#090706] via-[#090706]/60 to-transparent md:bg-gradient-to-r md:from-[#090706]/90 md:via-[#090706]/45" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-4 pb-6 pt-10 sm:px-6 md:pt-[7vh] lg:px-8">
        <div className="hero-rise">
          <h1 className="font-headline text-[clamp(3.6rem,min(10vw,17vh),10rem)] font-extrabold uppercase leading-[1.02]">
            <span className="md:block">Graded hardwood </span>
            <span className="md:block">charcoal, direct </span>
            <span className="md:block">from source</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            Screened, high-density natural wood charcoal for industrial,
            hospitality and wholesale buyers across India.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg" className="font-semibold">
              <Link href="/contact" data-testid="button-hero-quote">
                Request a quote <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/40 bg-black/30 font-semibold text-white"
            >
              <Link href="/products" data-testid="button-hero-products">
                See the grades
              </Link>
            </Button>
          </div>
        </div>

        <div className="mt-24 flex items-end md:mt-10 justify-between gap-6 pr-16">
          <dl className="hidden flex-1 grid-cols-3 gap-6 border-t border-white/25 pt-4 lg:grid">
            {FACTS.map((f) => (
              <div key={f.label}>
                <dt className="text-sm text-white/70">{f.label}</dt>
                <dd className="mt-0.5 text-sm font-semibold">{f.value}</dd>
              </div>
            ))}
          </dl>
          {!reduced && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={
                paused ? "Play background motion" : "Pause background motion"
              }
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-white/30 bg-black/40 text-white hover:bg-black/70"
              data-testid="button-hero-motion"
            >
              {paused ? (
                <Play className="h-4 w-4" />
              ) : (
                <Pause className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div>
      <Hero />

      <dl className="grid gap-x-6 gap-y-5 border-b sm:grid-cols-3 border-border bg-card px-4 py-8 sm:px-6 lg:hidden">
        {FACTS.map((f) => (
          <div key={f.label}>
            <dt className="text-sm text-muted-foreground">{f.label}</dt>
            <dd className="mt-0.5 text-sm font-semibold">{f.value}</dd>
          </div>
        ))}
      </dl>

      <SackPour />
      <BurnStage heading="From hardwood to a loaded truck" steps={STEPS} />

      {/* GRADES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-2xl font-headline text-6xl font-extrabold uppercase leading-[0.9] sm:text-8xl">
            Pick your grade
          </h2>
          <Button asChild variant="outline" className="font-semibold">
            <Link href="/products" data-testid="button-view-all-products">
              Full specifications <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="mt-10 flex flex-col gap-3 lg:h-[34rem] lg:flex-row">
          {PRODUCTS.map((p) => (
            <Link
              key={p.id}
              href={`/products#${p.id}`}
              data-testid={`card-product-${p.title}`}
              className="group relative isolate flex min-h-72 items-end overflow-hidden rounded-xl text-white transition-[flex-grow] duration-700 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none lg:min-w-0 lg:flex-1 lg:hover:grow-[2] lg:focus-visible:grow-[2]"
            >
              <Photo
                photo={p.img}
                alt=""
                loading="lazy"
                className="absolute inset-0 -z-10 h-full w-full object-cover"
              />
              <span className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/60 to-black/10" />
              <span className="block p-5 lg:w-72">
                <span className="block font-display text-xl font-bold leading-tight">
                  {p.title}
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-white/85">
                  {p.desc}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* SUPPLY */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-x-14 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-20">
          <h2 className="font-headline text-5xl font-extrabold uppercase leading-[0.92] sm:text-7xl">
            By truck, across India
          </h2>
          <div>
            <p className="mt-5 max-w-prose lg:mt-0 leading-relaxed text-muted-foreground">
              Full truckload and recurring bagged deliveries for wholesalers,
              hotels, restaurants, tandoor kitchens, and industrial buyers, with
              GST invoicing and weighbridge verification. {MINIMUM_ORDER}
            </p>
            <Button asChild variant="outline" className="mt-7 font-semibold">
              <Link href="/contact?mode=domestic">
                Request a quote <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:px-8 lg:py-28">
        <h2 className="font-headline text-5xl font-extrabold uppercase leading-[0.92] sm:text-7xl">
          Dependable supply, no broker surprises
        </h2>
        <dl className="divide-y divide-border border-y border-border">
          {WHY.map((w) => (
            <div
              key={w.title}
              className="grid gap-1.5 py-5 sm:grid-cols-[14rem_1fr] sm:gap-6"
            >
              <dt className="font-display text-lg font-bold leading-snug">
                {w.title}
              </dt>
              <dd className="leading-relaxed text-muted-foreground">
                {w.desc}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* CTA */}
      <section className="relative isolate overflow-hidden bg-[#090706] text-white">
        <Photo
          photo={PHOTOS.hero}
          screen
          alt=""
          loading="lazy"
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#090706] via-[#090706]/80 to-[#090706]/20" />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <h2 className="max-w-4xl font-headline text-6xl font-extrabold uppercase leading-[0.88] sm:text-8xl">
            Tell us the grade, the tonnage and where it's going
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85">
            Request a truckload quote or a sample stock inspection video.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="font-semibold">
              <Link href="/contact" data-testid="button-cta-quote">
                Request a quote
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/40 bg-black/30 font-semibold text-white"
            >
              <a
                href={whatsappLink(
                  "Hello Pranay Traders, I would like a charcoal quote.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="button-cta-whatsapp"
              >
                <SiWhatsapp className="mr-2 h-4 w-4" /> WhatsApp us
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
