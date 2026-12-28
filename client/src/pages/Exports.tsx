import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { BUSINESS, whatsappLink } from "@/lib/business";
import {
  Ship,
  Truck,
  FileCheck2,
  ShieldCheck,
  Package,
  Anchor,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { SiWhatsapp } from "react-icons/si";

const EXPORT_DOCS = [
  "Commercial Invoice & Packing List",
  "Certificate of Origin (CoO)",
  "Material Safety Data Sheet (MSDS)",
  "Self-Heating Test (SHT) / Vanning Documentation",
  "Phytosanitary / Fumigation Certificate (as required by destination)",
  "Third-Party Pre-Shipment Inspection Support (SGS / Intertek)",
];

const TRADE_TERMS = [
  {
    title: "Container Configurations",
    detail:
      "20ft and 40ft High Cube (HC) containers loaded in loose-stacked bags or palletized configurations based on buyer unloading requirements.",
  },
  {
    title: "Incoterms Supported",
    detail:
      "FOB (Indian Ports), CIF (Destination Port), and EXW (Yard / Warehouse) depending on your freight forwarder arrangement.",
  },
  {
    title: "Packaging & OEM Branding",
    detail:
      "Heavy-duty PP woven sacks, laminated moisture-barrier bags, or Kraft paper bags in 5 kg, 10 kg, 20 kg, 25 kg, and 50 kg sizes with custom private-label printing.",
  },
  {
    title: "Payment & Contracts",
    detail:
      "Transparent terms structured for recurring B2B supply: T/T and Irrevocable L/C for international orders; GST-invoiced NEFT/RTGS for Indian bulk dispatches.",
  },
];

export default function Exports() {
  return (
    <div>
      {/* HERO */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <span className="text-sm font-bold uppercase tracking-wider text-primary">
            Exports &amp; Logistics
          </span>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Built for Indian truckloads and global container shipments
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Whether you are procuring full truckloads across India or importing
            20ft and 40ft containers overseas, we coordinate grading, moisture
            checks, packing, and port dispatch from Andhra Pradesh.
          </p>
        </div>
      </section>

      {/* TWO-TRACK LOGISTICS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-card-border bg-card p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Truck className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-extrabold text-foreground">
              Domestic Supply (Pan-India)
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Direct dispatch from our Andhra Pradesh sourcing network to
              wholesalers, hotel chains, tandoor kitchens, and industrial plants
              pan-India, including Telangana, Tamil Nadu, Karnataka, and
              Maharashtra.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-foreground">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Full Truckload (FTL) and recurring monthly wholesale supply
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Weighbridge-verified dispatch with full GST invoicing
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Sturdy 25 kg / 50 kg woven or jute sacks ready for warehousing
              </li>
            </ul>
            <div className="mt-7">
              <Button asChild className="font-semibold">
                <Link
                  href="/contact?mode=domestic"
                  data-testid="button-exports-domestic-rfq"
                >
                  Request Domestic Quote{" "}
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-primary/30 bg-card p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Ship className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-extrabold text-foreground">
              Global Exports (Container Loads)
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Export-sorted hardwood lump charcoal prepared for distributors and
              importers across the Middle East, Europe, Asia, and North America,
              with ocean-freight compliance handled cleanly.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-foreground">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                20ft &amp; 40ft HC container loading (loose-stacked or
                palletized)
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Low-dust multi-stage screening &amp; pre-stuffing moisture
                checks
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Private-label / OEM Kraft and PP bag printing available
              </li>
            </ul>
            <div className="mt-7">
              <Button asChild className="font-semibold">
                <Link
                  href="/contact?mode=export"
                  data-testid="button-exports-global-rfq"
                >
                  Request Export Quote <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* PORTS & COMPLIANCE */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
              <Anchor className="h-4 w-4" /> Strategic East-Coast Access
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground">
              Ports of Loading
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Our location in Andhra Pradesh provides direct road access to
              major Indian east-coast container terminals, minimizing inland
              haulage time and port transit delays.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {BUSINESS.exportPorts.map((port) => (
                <div
                  key={port}
                  className="flex items-center gap-2.5 rounded-xl border border-card-border bg-background px-4 py-3.5 text-sm font-semibold text-foreground"
                >
                  <Ship className="h-4 w-4 shrink-0 text-primary" />
                  {port}
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
              <FileCheck2 className="h-4 w-4" /> Sea Freight Compliance
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground">
              Export Documentation &amp; Inspection
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Charcoal shipments require strict cooling, moisture verification,
              and clean paperwork for carrier approval. We prepare full export
              documentation packs and welcome third-party yard inspection.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-foreground">
              {EXPORT_DOCS.map((doc) => (
                <li key={doc} className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {doc}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* TRADE TERMS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
            Commercial &amp; Packaging Terms
          </h2>
          <p className="mt-2 text-muted-foreground">
            Clear terms agreed up front so procurement teams and distributors
            can plan landed costs accurately.
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {TRADE_TERMS.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-card-border bg-card p-6"
            >
              <div className="flex items-center gap-2.5">
                <Package className="h-5 w-5 text-primary" />
                <h3 className="font-display text-lg font-bold text-foreground">
                  {item.title}
                </h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-sidebar">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 rounded-2xl border border-primary/30 bg-primary/10 p-8 text-center sm:p-10 lg:flex-row lg:text-left">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-sidebar-foreground sm:text-3xl">
                Need FOB / CIF container pricing or a domestic truckload quote?
              </h2>
              <p className="mt-2 text-sm text-sidebar-foreground/75">
                Share your destination port or city, target grade, and bag size
                for a direct response from our trade desk.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" className="font-semibold">
                <Link href="/contact?mode=export">Open RFQ Form</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-sidebar-foreground/30 font-semibold text-sidebar-foreground"
              >
                <a
                  href={whatsappLink(
                    "Hello Pranay Traders, I would like an export / bulk charcoal quote.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <SiWhatsapp className="mr-2 h-4 w-4" /> WhatsApp Trade Desk
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
