export interface BrandLogoProps {
  readonly alt?: string;
}

/**
 * Renders the locked AC-3 raster PNG lockups without SVG reconstruction:
 * - Desktop (>= sm, >= 28px height): primary lockup with Signal Amber / Copper vertical hairline
 * - Compact mobile (< sm): hairline-free small lockup for sharpness
 * Theme polarity is switched via CSS visibility on the theme pair wrappers tied to
 * [data-theme="light"] with zero hydration flash and no responsive utility clashes.
 */
export function BrandLogo({ alt = "Luiz Castilho" }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center">
      <span className="brand-pair-dark inline-flex items-center">
        <img
          src="/brand/logo-accent-dark.png"
          alt={alt}
          width={80}
          height={32}
          className="hidden h-8 w-auto object-contain sm:block"
        />
        <img
          src="/brand/logo-small-dark.png"
          alt={alt}
          width={64}
          height={24}
          className="block h-6 w-auto object-contain sm:hidden"
        />
      </span>
      <span className="brand-pair-light inline-flex items-center">
        <img
          src="/brand/logo-accent-light.png"
          alt={alt}
          width={80}
          height={32}
          className="hidden h-8 w-auto object-contain sm:block"
        />
        <img
          src="/brand/logo-small-light.png"
          alt={alt}
          width={64}
          height={24}
          className="block h-6 w-auto object-contain sm:hidden"
        />
      </span>
    </span>
  );
}
