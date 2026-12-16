interface BrandMarkProps {
  variant: "light" | "dark";
  className?: string;
}

export const BrandMark = ({ variant, className = "" }: BrandMarkProps) => (
  <a href="/" className={`inline-flex items-center gap-3 ${className}`} aria-label="TickWise home">
    <img
      src={`/logos/tickwise-${variant}.png`}
      alt="TickWise"
      className="h-12 w-auto rounded-xl object-contain"
    />
    <span className={`font-semibold tracking-tight ${variant === "light" ? "text-white" : "text-ink"}`}>TickWise</span>
  </a>
);