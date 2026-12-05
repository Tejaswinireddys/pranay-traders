// Optional GA4. No-ops unless VITE_GA_ID is a measurement ID at build time.
// The first page view includes UTM parameters from the landing URL.

const GA_ID = (import.meta.env.VITE_GA_ID ?? "").trim();
const GA_ID_PATTERN = /^G-[A-Za-z0-9]+$/;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function initAnalytics() {
  if (!GA_ID_PATTERN.test(GA_ID) || typeof document === "undefined") return;
  if (window.gtag) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // GA reads the Arguments object, matching the official snippet.
    window.dataLayer?.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(script);
}
