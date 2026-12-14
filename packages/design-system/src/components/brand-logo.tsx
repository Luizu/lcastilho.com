export type BrandLogoTone = "auto" | "dark" | "light";

export interface BrandLogoProps {
  readonly alt?: string;
  readonly tone?: BrandLogoTone;
  readonly size?: "default" | "compact";
}

/**
 * Renders the tight-cropped transparent AC-3 raster PNG logo mark with zero
 * background box and zero SVG reconstruction.
 * - `tone="auto"` (default) swaps dark/light PNGs via CSS with zero hydration flash
 * - `tone="dark"` renders `/brand/logo-white-tight.png` on Obsidian `#0E1013` surfaces
 * - `tone="light"` renders `/brand/logo-black-tight.png` on Mineral Paper `#F4F3EF` surfaces
 */
export function BrandLogo({
  alt = "Luiz Castilho",
  tone = "auto",
  size = "default",
}: BrandLogoProps) {
  const sizeClass =
    size === "compact" ? "h-[22px] w-auto object-contain" : "h-[22px] w-auto object-contain sm:h-6";

  switch (tone) {
    case "dark":
      return (
        <span className="inline-flex items-center">
          <img
            src="/brand/logo-white-tight.png"
            alt={alt}
            width={108}
            height={28}
            className={sizeClass}
          />
        </span>
      );
    case "light":
      return (
        <span className="inline-flex items-center">
          <img
            src="/brand/logo-black-tight.png"
            alt={alt}
            width={108}
            height={28}
            className={sizeClass}
          />
        </span>
      );
    case "auto":
      return (
        <span className="inline-flex items-center">
          <img
            src="/brand/logo-white-tight.png"
            alt={alt}
            width={108}
            height={28}
            className={`lc-logo-dark ${sizeClass}`}
          />
          <img
            src="/brand/logo-black-tight.png"
            alt={alt}
            width={108}
            height={28}
            className={`lc-logo-light ${sizeClass}`}
          />
        </span>
      );
    default: {
      const exhaustive: never = tone;
      throw new Error(`Unhandled BrandLogoTone: ${String(exhaustive)}`);
    }
  }
}
