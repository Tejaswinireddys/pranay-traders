import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/business";
import { GRADES } from "@/lib/grades";
import {
  Flame,
  Boxes,
  Utensils,
  Factory,
  Check,
  ArrowRight,
} from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import prodWood from "@/assets/prod_wood.jpg";
import yardSacksOpenWide from "@/assets/yard_sacks_open_wide.jpg";
import prodBbq from "@/assets/prod_bbq.jpg";
import prodIndustrial from "@/assets/prod_industrial.jpg";

const PRODUCTS = [
  {
    id: GRADES.lump.id,
    icon: Flame,
    title: GRADES.lump.name,
    img: prodWood,
    desc: "Natural dense hardwood lump charcoal produced with zero chemical binders or additives. Screened for clean fracture, reliable ignition, and sustained heat.",
    specs: [
      {
        label: "Raw Material",
        value: "100% Natural Hardwood (Andhra Pradesh origin)",
      },
      {
        label: "Burn Profile",
        value: "High heat output, low ash, minimal smoke",
      },
      { label: "Grading", value: "Screened lump sizes, low dust tolerance" },
      {
        label: "Lab Report",
        value: "Batch proximate analysis available on request",
      },
    ],
    features: [
      "100% natural hardwood, no chemicals",
      "High calorific output & low ash",
      "Clean, long-lasting burn",
      "Moisture checked prior to bagging",
    ],
    quantities: ["5 kg", "10 kg", "25 kg", "1 Ton", "20ft Container"],
  },
  {
    id: GRADES.export.id,
    icon: Factory,
    title: GRADES.export.name,
    img: prodIndustrial,
    desc: "Thick, high-density cylindrical hardwood charcoal logs built for international container importers, metallurgical/industrial applications, and high-volume contracts.",
    specs: [
      {
        label: "Piece Structure",
        value: "Large, dense cylindrical hardwood logs",
      },
      {
        label: "Quality Indicator",
        value: "Crisp metallic ring, complete carbonization",
      },
      {
        label: "Container Loads",
        value: "20ft & 40ft HC (loose-stacked or palletized)",
      },
      {
        label: "Inspection",
        value: "SGS / Intertek pre-shipment inspection supported",
      },
    ],
    features: [
      "Consistent batch density across shipments",
      "Screened to keep fines and dust minimal",
      "FOB / CIF export documentation ready",
      "Scheduled monthly contract supply",
    ],
    quantities: [
      "10 Tons",
      "20ft Container",
      "40ft HC Container",
      "Monthly Contract",
    ],
  },
  {
    id: GRADES.bbq.id,
    icon: Utensils,
    title: GRADES.bbq.name,
    img: prodBbq,
    desc: "Uniform, long-burning hardwood coals selected for hotels, tandoor kitchens, steakhouses, and commercial barbecue distributors requiring steady service heat.",
    specs: [
      {
        label: "Target Use",
        value: "Tandoor ovens, open grills, hotels & BBQ retail",
      },
      {
        label: "Performance",
        value: "Steady ember bed, low sparking, neutral aroma",
      },
      {
        label: "Packaging",
        value: "10 kg / 20 kg / 25 kg Kraft or PP woven bags",
      },
      { label: "OEM Option", value: "Custom distributor branding available" },
    ],
    features: [
      "Steady, even heat for long kitchen shifts",
      "Low smoke and minimal sparking",
      "Clean uniform lump grading",
      "Recurring supply for hospitality chains",
    ],
    quantities: ["10 kg", "25 kg", "1 Ton", "Monthly Supply"],
  },
  {
    id: GRADES.bags.id,
    icon: Boxes,
    title: GRADES.bags.name,
    img: yardSacksOpenWide,
    desc: "Charcoal packed to specification in sturdy woven polypropylene, jute, or laminated Kraft sacks for regional wholesalers, retail chains, and overseas private-label buyers.",
    specs: [
      {
        label: "Bag Options",
        value: "PP woven, jute sacks, Kraft paper, or jumbo bags",
      },
      {
        label: "Weight Control",
        value: "Calibrated scale fill & weighbridge verification",
      },
      {
        label: "Domestic Dispatch",
        value: "Full Truckload (FTL) across India",
      },
      {
        label: "Private Label",
        value: "Custom stencil or printed OEM bags on bulk orders",
      },
    ],
    features: [
      "Woven, jute, or Kraft sack packing",
      "Consistent net weight per bag",
      "Stackable for clean warehouse storage",
      "Flexible domestic & export packing",
    ],
    quantities: ["25 kg bag", "50 kg bag", "5 Tons", "Full Truckload"],
  },
];

export default function Products() {
  return (
    <div>
      {/* HERO */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <span className="text-sm font-bold uppercase tracking-wider text-primary">
            Products &amp; Specifications
          </span>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Graded wood charcoal for domestic &amp; global buyers
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Select any grade or click a quantity option below to pre-fill a
            direct quote request with our trade desk.
          </p>
        </div>
      </section>

      {/* PRODUCT BLOCKS */}
      <div className="mx-auto max-w-7xl space-y-20 px-4 py-20 sm:px-6 lg:px-8">
        {PRODUCTS.map((p, i) => (
          <section
            key={p.id}
            id={p.id}
            className="grid scroll-mt-24 items-start gap-10 lg:grid-cols-2"
            data-testid={`section-product-${p.id}`}
          >
            <div className={i % 2 === 1 ? "lg:order-2" : ""}>
              <div className="overflow-hidden rounded-2xl border border-card-border bg-muted/20 shadow-lg">
                <img
                  src={p.img}
                  alt={p.title}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
            <div className={i % 2 === 1 ? "lg:order-1" : ""}>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <p.icon className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-foreground">
                {p.title}
              </h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                {p.desc}
              </p>

              {/* TECHNICAL SPEC TABLE */}
              <div className="mt-6 overflow-hidden rounded-xl border border-card-border bg-card">
                <dl className="divide-y divide-border text-sm">
                  {p.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="grid grid-cols-1 gap-1 px-4 py-2.5 sm:grid-cols-3 sm:gap-4"
                    >
                      <dt className="font-semibold text-foreground">
                        {spec.label}
                      </dt>
                      <dd className="text-muted-foreground sm:col-span-2">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {p.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2 text-sm text-foreground"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {f}
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Quick-select volume
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Opens a pre-filled quote
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {p.quantities.map((q) => {
                    const isExport = q.toLowerCase().includes("container");
                    const href = `/contact?mode=${isExport ? "export" : "domestic"}&product=${encodeURIComponent(p.title)}&qty=${encodeURIComponent(q)}`;
                    return (
                      <Link
                        key={q}
                        href={href}
                        className="inline-flex items-center rounded-full border border-border bg-secondary/70 px-3.5 py-1.5 text-xs font-semibold text-secondary-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                      >
                        {q}
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild className="font-semibold">
                  <Link
                    href={`/contact?product=${encodeURIComponent(p.title)}`}
                    data-testid={`button-inquire-${p.id}`}
                  >
                    Request Quote <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="font-semibold">
                  <a
                    href={whatsappLink(
                      `Hello Pranay Traders, I am interested in ${p.title}. Please share current pricing and availability.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`button-whatsapp-${p.id}`}
                  >
                    <SiWhatsapp className="mr-2 h-4 w-4" /> WhatsApp
                  </a>
                </Button>
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* BOTTOM CTA */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
            Need custom lump sizing, OEM bags, or container pricing?
          </h2>
          <p className="mt-3 text-muted-foreground">
            Share your target specifications and destination port or city for a
            tailored quotation.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="font-semibold">
              <Link href="/contact" data-testid="button-products-quote">
                Open RFQ Form
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="font-semibold"
            >
              <Link href="/exports">View Export Logistics</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
