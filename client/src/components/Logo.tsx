import { BUSINESS } from "@/lib/business";
import badge from "@/assets/logo-badge.webp";
import badgeSmall from "@/assets/logo-badge-small.webp";

/** Header logo: the full badge, with the name repeated as readable text. */
export function Logo() {
  return (
    <div className="flex items-center gap-2.5" data-testid="logo">
      <img
        src={badgeSmall}
        alt=""
        width={204}
        height={204}
        className="h-14 w-14 shrink-0 lg:h-[4.25rem] lg:w-[4.25rem]"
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
