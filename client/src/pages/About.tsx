import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  Truck,
  HandCoins,
  Users,
  Target,
  Eye,
  ArrowRight,
} from "lucide-react";
import galWarehouse from "@/assets/gal_warehouse.jpg";
import galPacking from "@/assets/gal_packing.jpg";
import galWood from "@/assets/gal_wood.jpg";

const OPERATING_PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Source-Level Grading",
    desc: "Charcoal is inspected at the yard for density, complete carbonization, and moisture before it ever goes into a sack.",
  },
  {
    icon: Truck,
    title: "Reliable Dispatch Schedules",
    desc: "Coordinated road freight across India and east-coast port haulage so commercial buyers stay stocked year-round.",
  },
  {
    icon: HandCoins,
    title: "Direct, Transparent Rates",
    desc: "Clear per-ton and FOB/CIF quotations with straightforward weight verification and zero hidden charges.",
  },
  {
    icon: Users,
    title: "Built Around Repeat Buyers",
    desc: "We focus on long-term commercial partnerships with wholesalers, hospitality groups, industrial plants, and importers.",
  },
];

export default function About() {
  return (
    <div>
      {/* HERO */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <span className="text-sm font-bold uppercase tracking-wider text-primary">
            About Pranay Traders
          </span>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Direct hardwood charcoal trading from Andhra Pradesh to global markets
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            We bridge regional hardwood charcoal production with serious
            domestic bulk buyers and international container importers through
            consistent grading and dependable logistics.
          </p>
        </div>
      </section>

      {/* STORY */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
              Who we are
            </h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-muted-foreground">
              <p>
                Pranay Traders is a wood charcoal trading company operating out
                of Andhra Pradesh, India. We supply natural hardwood lump
                charcoal to wholesalers, hotel and restaurant chains, barbecue
                distributors, industrial facilities, and overseas importers.
              </p>
              <p>
                In commodity trading, consistency matters more than promises.
                Our operation focuses on four fundamentals: sourcing dense
                hardwood stock, screening cleanly to control dust, verifying
                moisture and weight before dispatch, and shipping on schedule.
              </p>
              <p>
                Whether you are ordering a domestic full truckload or planning a
                recurring 20ft or 40ft container schedule, you deal directly with
                our trading desk for transparent pricing, live stock inspection
                updates, and complete documentation.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products">
                <Button
                  className="font-semibold"
                  data-testid="button-about-products"
                >
                  View Specifications <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/exports">
                <Button variant="outline" className="font-semibold">
                  Exports &amp; Logistics
                </Button>
              </Link>
            </div>
          </div>

          {/* Eager-loaded images prevent blank dark boxes above the fold */}
          <div className="grid grid-cols-2 gap-4">
            <img
              src={galWarehouse}
              alt="Charcoal warehouse storage"
              loading="eager"
              decoding="sync"
              className="col-span-2 aspect-[16/10] w-full rounded-xl border border-card-border bg-muted/20 object-cover shadow-md"
            />
            <img
              src={galWood}
              alt="Seasoned hardwood logs"
              loading="eager"
              decoding="sync"
              className="aspect-square w-full rounded-xl border border-card-border bg-muted/20 object-cover shadow-md"
            />
            <img
              src={galPacking}
              alt="Packing charcoal into woven sacks"
              loading="eager"
              decoding="sync"
              className="aspect-square w-full rounded-xl border border-card-border bg-muted/20 object-cover shadow-md"
            />
          </div>
        </div>
      </section>

      {/* MISSION / VISION */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-16 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="rounded-2xl border border-card-border bg-background p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Target className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-foreground">
              Our Mission
            </h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              To deliver consistently graded, high-heat hardwood charcoal with
              honest weight, clean documentation, and dependable dispatch for
              both Indian bulk buyers and international importers.
            </p>
          </div>
          <div className="rounded-2xl border border-card-border bg-background p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Eye className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-foreground">
              Our Vision
            </h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              To stand as a benchmark Indian wood charcoal exporter recognized
              worldwide for transparent trading, verifiable quality control, and
              long-term commercial reliability.
            </p>
          </div>
        </div>
      </section>

      {/* OPERATING PRINCIPLES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            How we operate
          </h2>
          <p className="mt-3 text-muted-foreground">
            The standards behind every truckload and export container we ship.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {OPERATING_PRINCIPLES.map((v) => (
            <div
              key={v.title}
              className="rounded-xl border border-card-border bg-card p-6"
              data-testid={`card-value-${v.title}`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <v.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-bold text-foreground">{v.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {v.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
