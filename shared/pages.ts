// Title and description for every public page. The build writes these into each
// page's HTML, and the client applies them again when the visitor navigates.

export const SITE_URL = "https://pranay-traders.vercel.app";

export interface PageMeta {
  title: string;
  description: string;
  /** Keep the page out of search results. */
  noindex?: boolean;
}

export const PAGES: Record<string, PageMeta> = {
  "/": {
    title: "Pranay Traders | Hardwood Charcoal Exporter & Bulk Supplier, India",
    description:
      "Pranay Traders supplies graded natural hardwood charcoal direct from Andhra Pradesh, India. Domestic full-truckload supply and 20ft/40ft container exports for wholesalers, restaurants, BBQ distributors, and industrial buyers.",
  },
  "/products": {
    title: "Charcoal Grades & Specifications | Pranay Traders",
    description:
      "Compare hardwood lump, export and cylindrical, restaurant and BBQ, and bagged wholesale charcoal, with specifications, packing options and quick quote requests.",
  },
  "/exports": {
    title: "Charcoal Exports, Ports & Shipping Terms | Pranay Traders",
    description:
      "20ft and 40ft HC charcoal containers from Visakhapatnam, Krishnapatnam, Kakinada and Chennai on FOB, CIF or EXW terms, plus full truckloads across India.",
  },
  "/gallery": {
    title: "Charcoal Stock & Yard Gallery | Pranay Traders",
    description:
      "See charcoal grades, filled jute sacks and yard stock, and watch a full sack of hardwood charcoal being emptied in the yard.",
  },
  "/about": {
    title: "About Us | Pranay Traders, Andhra Pradesh",
    description:
      "Pranay Traders is a wood charcoal trading company in Andhra Pradesh, India, supplying wholesalers, hospitality groups, industrial plants and overseas importers.",
  },
  "/updates": {
    title: "Stock & Dispatch Updates | Pranay Traders",
    description:
      "Stock arrivals, bulk dispatches and seasonal supply announcements from the Pranay Traders charcoal trade desk.",
  },
  "/contact": {
    title: "Request a Charcoal Quote or Ask a Question | Pranay Traders",
    description:
      "Request a domestic truckload or export container quote for hardwood charcoal. Share your grade, volume and destination by form, WhatsApp, phone or email.",
  },
  "/admin": {
    title: "Admin | Pranay Traders",
    description: "Owner sign-in for Pranay Traders.",
    noindex: true,
  },
};

export const NOT_FOUND: PageMeta = {
  title: "Page Not Found | Pranay Traders",
  description: "This page does not exist or has moved.",
  noindex: true,
};
