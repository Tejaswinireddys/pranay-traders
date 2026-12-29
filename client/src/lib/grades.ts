/** The one place charcoal grades are named. Every page and the footer read it. */
export const GRADES = {
  lump: { id: "wood-charcoal", name: "Hardwood Lump Charcoal" },
  cylindrical: { id: "industrial", name: "Cylindrical Grade" },
  bbq: { id: "bbq-charcoal", name: "Restaurant & BBQ Grade" },
  bags: { id: "bulk-bags", name: "Wholesale & OEM Bags" },
} as const;

export const BAG_WEIGHTS = "10, 20, 25 or 50 kg";
export const MINIMUM_ORDER =
  "Delivery starts at one truckload. Nearby buyers can collect smaller loads from our yard.";
/** Saved as the destination when the buyer collects, so keep this exact text. */
export const YARD_PICKUP = "Yard pickup";
