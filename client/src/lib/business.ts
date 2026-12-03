// Central business configuration for Pranay Traders.
export const BUSINESS = {
  name: "Pranay Traders",
  tagline: "Graded Hardwood Charcoal, Direct from Andhra Pradesh",
  subTagline: "Domestic Full-Truckload Supply & Global Container Exports",
  location: "Andhra Pradesh, India",
  phoneDisplay: "+91 99486 82259",
  phoneRaw: "+919948682259",
  whatsapp: "919948682259",
  emailPrimary: "contact@pranaytraders.com",
  emailSecondary: "pranaytradersap@gmail.com",
  // Set showSocials to true once official LinkedIn / Instagram profiles are active with posts.
  showSocials: false,
  linkedin: "https://www.linkedin.com/company/pranay-traders",
  instagram: "https://www.instagram.com/pranaytradersap",
  instagramHandle: "@pranaytradersap",
  facebook: "https://www.facebook.com/pranaytraders.ap",
  linkedinName: "Pranay Traders",
  exportPorts: [
    "Visakhapatnam Port (INVTZ)",
    "Krishnapatnam Port (INKRI)",
    "Kakinada Port (INKAK)",
    "Chennai Port (INMAA)",
  ],
  mapsEmbed:
    "https://www.google.com/maps?q=Andhra+Pradesh,+India&output=embed",
} as const;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${BUSINESS.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function mailtoLink(to: string, subject?: string, body?: string) {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const qs = params.toString();
  return qs ? `mailto:${to}?${qs}` : `mailto:${to}`;
}
