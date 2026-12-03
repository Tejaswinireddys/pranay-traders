import { BUSINESS } from "@/lib/business";

export function Logo({
  className = "",
  showText = true,
  inverted = false,
}: {
  className?: string;
  showText?: boolean;
  inverted?: boolean;
}) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`} data-testid="logo">
      <svg
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="9" fill="#161412" />
        {/* Hexagonal carbon-crystal frame */}
        <polygon
          points="20,4.5 33.5,12.2 33.5,27.8 20,35.5 6.5,27.8 6.5,12.2"
          fill="none"
          stroke="#F5EFE6"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        {/* Amber ember facet */}
        <polygon points="20,6.5 9.8,12.4 15.2,15.2 20,12.2" fill="#EA7317" />
        {/* Interlocking PT monogram */}
        <path
          d="M12.6 27.4V15.2h5.2c2.2 0 3.6 1.2 3.6 3.1 0 2-1.4 3.2-3.6 3.2h-2.3v5.9h-2.9Zm2.9-8.5h2c.9 0 1.4-.4 1.4-1.1s-.5-1.1-1.4-1.1h-2v2.2Z"
          fill="#F5EFE6"
        />
        <path
          d="M21.8 15.2h7.6v2.5h-2.4v9.7h-2.9v-9.7h-2.3v-2.5Z"
          fill="#F5EFE6"
        />
        {/* Subtle ember dot accent inside P bowl */}
        <rect x="15.5" y="16.9" width="2.4" height="1.7" rx="0.4" fill="#EA7317" />
      </svg>
      {showText && (
        <div className="leading-none">
          <span
            className={`block font-display text-[1.05rem] font-extrabold tracking-tight ${
              inverted ? "text-sidebar-foreground" : "text-foreground"
            }`}
          >
            {BUSINESS.name}
          </span>
          <span className="mt-0.5 block text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-primary">
            Wood Charcoal Trading
          </span>
        </div>
      )}
    </div>
  );
}
