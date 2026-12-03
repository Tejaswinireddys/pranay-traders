import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/business";
import {
  Flame,
  Truck,
  ShieldCheck,
  HandCoins,
  Factory,
  Utensils,
  Boxes,
  ArrowRight,
  CheckCircle2,
  Ship,
  Globe2,
  Scale,
} from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import heroImg from "@/assets/hero.jpg";
import prodWood from "@/assets/prod_wood.jpg";
import prodBulk from "@/assets/prod_bulk.jpg";
import prodBbq from "@/assets/prod_bbq.jpg";
import prodIndustrial from "@/assets/prod_industrial.jpg";
import galQuality from "@/assets/gal_quality.jpg";

const PRODUCTS = [
  {
    id: "wood-charcoal",
    icon: Flame,
    title: "Hardwood Lump Charcoal",
    desc: "Dense natural hardwood lump charcoal with strong carbonization, steady heat output, and low ash residue.",
    img: prodWood,
  },
  {
    id: "industrial",
    icon: Factory,
    title: "Export & Cylindrical Grade",
    desc: "Thick, screened hardwood logs with minimal dust and crisp metallic density for overseas importers and bulk contracts.",
    img: prodIndustrial,
  },
  {
    id: "bbq-charcoal",
    icon: Utensils,
    title: "Restaurant & BBQ Grade",
    desc: "Long-burning, low-spark charcoal graded for tandoor kitchens, steakhouses, hotels, and commercial grills.",
    img: prodBbq,
  },
  {
    id: "bulk-bags",
    icon: Boxes,
    title: "Wholesale & OEM Bags",
    desc: "Packed in heavy-duty PP woven, jute, or Kraft paper bags in 5 kg to 50 kg weights with private-label options.",
    img: prodBulk,
  },
];

const PROOF_METRICS = [
  {
    icon: Globe2,
    label: "Direct Origin",
    value: "Andhra Pradesh, India",
  },
  {
    icon: Ship,
    label: "Export Readiness",
    value: "20ft & 40ft HC (FOB / CIF)",
  },
  {
    icon: Truck,
    label: "Domestic Dispatch",
    value: "Full Truckload Pan-India",
  },
  {
    icon: Scale,
    label: "Quality Control",
    value: "Screened & Weighbridge Verified",
  },
];

const QC_STEPS = [
  {
    step: "01",
    title: "Hardwood Selection",
    desc: "Dense, seasoned hardwood sourced directly from Andhra Pradesh yards without chemical binders or fillers.",
  },
  {
    step: "02",
    title: "Controlled Carbonization",
    desc: "Properly cooled batches checked for metallic ring density, clean fracture, and zero unburnt wood.",
  },
  {
    step: "03",
    title: "Multi-Stage Screening",
    desc: "Lumps are size-graded and sieved to keep dust and fines low before bagging for hospitality or export.",
  },
  {
    step: "04",
    title: "Moisture Check & Loading",
    desc: "Stock is moisture-checked, weighed on calibrated scales, and loaded cleanly into trucks or containers.",
  },
];

const WHY = [
  {
    icon: ShieldCheck,
    title: "Batch-Level Grading",
    desc: "Every dispatch is inspected for lump size, moisture, and fines before loading leaves the yard.",
  },
  {
    icon: Truck,
    title: "Domestic & Port Logistics",
    desc: "Direct road dispatch across India and streamlined container loading via Visakhapatnam, Krishnapatnam, Kakinada, and Chennai.",
  },
  {
    icon: HandCoins,
    title: "Direct Yard Pricing",
    desc: "Straightforward, transparent rates without unnecessary broker layers for both wholesalers and container buyers.",
  },
  {
    icon: Globe2,
    title: "Built for Repeat Contracts",
    desc: "Consistent sizing and dependable monthly supply schedules so your kitchens, warehouses, or retail lines never run dry.",
  },
];

export default function Home() {
  return (
    <div>
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        <img
          src={heroImg}
          alt="Natural hardwood charcoal embers"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/92 to-background/35 dark:from-black dark:via-black/85 dark:to-black/35" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-36">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              <Flame className="h-3.5 w-3.5" /> Andhra Pradesh, India · Domestic &amp; Export
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Graded Hardwood <span className="text-primary">Charcoal</span>,
              Direct from Source
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/85 sm:text-lg">
              Pranay Traders supplies screened, high-density natural wood
              charcoal for Indian industrial and hospitality buyers as well as
              global 20ft and 40ft container importers.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact">
                <Button
                  size="lg"
                  className="font-semibold"
                  data-testid="button-hero-quote"
                >
                  Request Bulk / Export Quote{" "}
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/products">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-foreground/30 font-semibold"
                  data-testid="button-hero-products"
                >
                  View Grade Specifications
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* OPERATIONAL PROOF STRIP */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {PROOF_METRICS.map((m) => (
            <div key={m.label} className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <m.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {m.label}
                </p>
                <p className="text-sm font-bold text-foreground">{m.value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TWO-TRACK SUPPLY MODEL */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-card-border bg-card p-8">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <Truck className="h-4 w-4" /> Pan-India Supply
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-foreground">
              Domestic Bulk &amp; Wholesale
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              Full truckload and recurring bagged deliveries for wholesalers,
              hotels, restaurants, tandoor kitchens, and industrial buyers
              across India with GST invoicing and weighbridge verification.
            </p>
            <Link href="/contact?mode=domestic" className="mt-5 inline-block">
              <Button variant="outline" size="sm" className="font-semibold">
                Domestic Inquiry <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="rounded-2xl border border-primary/30 bg-card p-8">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <Ship className="h-4 w-4" /> International Trade
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-foreground">
              Global Container Exports
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              Export-graded charcoal in PP woven, Kraft, or OEM private-label
              bags shipped in 20ft and 40ft HC containers via Visakhapatnam,
              Krishnapatnam, Kakinada, and Chennai ports on FOB or CIF terms.
            </p>
            <Link href="/exports" className="mt-5 inline-block">
              <Button variant="outline" size="sm" className="font-semibold">
                Exports &amp; Logistics{" "}
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Charcoal Grades We Supply
          </h2>
          <p className="mt-3 text-muted-foreground">
            Sorted by lump size, burn duration, and packaging format for
            hospitality, wholesale, industrial, and export orders.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map((p) => (
            <Link
              key={p.title}
              href={`/products#${p.id}`}
              data-testid={`card-product-${p.title}`}
              className="group block overflow-hidden rounded-xl border border-card-border bg-card hover-elevate"
            >
              <div className="relative h-48 overflow-hidden bg-muted/20">
                <img
                  src={p.img}
                  alt={p.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg bg-background/90 text-primary backdrop-blur">
                  <p.icon className="h-4 w-4" />
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-bold text-foreground">
                  {p.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {p.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link href="/products">
            <Button
              variant="outline"
              className="font-semibold"
              data-testid="button-view-all-products"
            >
              View Full Specifications <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* WHY US */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="relative">
            <img
              src={galQuality}
              alt="Inspecting graded wood charcoal stock"
              className="aspect-[4/3] w-full rounded-2xl object-cover shadow-lg"
            />
            <div className="absolute -bottom-5 -right-3 hidden rounded-xl border border-card-border bg-background px-6 py-4 shadow-lg sm:block">
              <p className="font-display text-xl font-extrabold text-primary">
                Pre-Dispatch QC
              </p>
              <p className="text-xs font-semibold text-muted-foreground">
                Screened · Moisture Checked · Weighed
              </p>
            </div>
          </div>
          <div>
            <span className="text-sm font-bold uppercase tracking-wider text-primary">
              Why Buyers Work With Us
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Dependable supply without broker surprises
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {WHY.map((w) => (
                <div key={w.title} className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <w.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">{w.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {w.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* QUALITY CONTROL PROCESS (REPLACES SELF-ATTRIBUTED QUOTE) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-wider text-primary">
            Quality Process
          </span>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            How every consignment is prepared
          </h2>
          <p className="mt-3 text-muted-foreground">
            Four checkpoints from hardwood sourcing to final truck or container
            loading.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {QC_STEPS.map((s) => (
            <div
              key={s.step}
              className="rounded-xl border border-card-border bg-card p-6"
            >
              <span className="font-display text-2xl font-extrabold text-primary/80">
                {s.step}
              </span>
              <h3 className="mt-3 font-display text-lg font-bold text-foreground">
                {s.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* WHO WE SERVE */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Buyers We Supply
            </h2>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {[
              "International Importers",
              "Regional Wholesalers",
              "Hotel & Restaurant Chains",
              "BBQ & Grill Distributors",
              "Industrial & Metallurgical Plants",
              "Private-Label Retail Brands",
            ].map((aud) => (
              <span
                key={aud}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground"
              >
                <CheckCircle2 className="h-4 w-4 text-primary" /> {aud}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative isolate overflow-hidden bg-sidebar">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 rounded-2xl border border-primary/30 bg-primary/10 p-8 text-center sm:p-12 sm:pr-16 lg:flex-row lg:text-left">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-sidebar-foreground sm:text-3xl">
                Ready to source graded hardwood charcoal?
              </h2>
              <p className="mt-2 text-sidebar-foreground/75">
                Request a domestic truckload quote, container FOB/CIF pricing,
                or sample stock inspection video.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/contact">
                <Button
                  size="lg"
                  className="font-semibold"
                  data-testid="button-cta-quote"
                >
                  Request Quote
                </Button>
              </Link>
              <a
                href={whatsappLink(
                  "Hello Pranay Traders, I would like a charcoal quote."
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  size="lg"
                  variant="outline"
                  className="border-sidebar-foreground/30 font-semibold text-sidebar-foreground"
                  data-testid="button-cta-whatsapp"
                >
                  <SiWhatsapp className="mr-2 h-4 w-4" /> WhatsApp Us
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
