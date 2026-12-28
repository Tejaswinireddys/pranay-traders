import { BUSINESS } from "@/lib/business";
import badge from "@/assets/logo-badge.webp";
import mark from "@/assets/logo-mark.webp";

/** Header logo: the flame from the badge, with the name as readable text. */
export function Logo() {
  return (
    <div className="flex items-center gap-2.5" data-testid="logo">
      <img
        src={mark}
        alt=""
        width={44}
        height={44}
        className="h-11 w-11 shrink-0"
      />
      <div className="leading-none">
        <span className="block font-display text-[1.05rem] font-extrabold tracking-tight text-foreground">
          {BUSINESS.name}
        </span>
        <span className="mt-0.5 block text-xs font-semibold uppercase tracking-[0.08em] text-primary">
          Hardwood Charcoal
        </span>
      </div>
    </div>
  );
}

/** The full round badge, for places with room to read its lettering. */
export function LogoBadge({ className = "" }: { className?: string }) {
  return (
    <img
      src={badge}
      alt="Pranay Traders, Hardwood Charcoal"
      width={480}
      height={480}
      loading="lazy"
      className={className}
      data-testid="logo-badge"
    />
  );
}
