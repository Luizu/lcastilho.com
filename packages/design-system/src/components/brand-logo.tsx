export interface BrandLogoProps {
  readonly alt?: string;
  readonly tone?: "dark" | "light";
  readonly size?: "default" | "compact";
}

/**
 * Renders the tight-cropped transparent AC-3 raster PNG logo mark with zero
 * background box and zero SVG reconstruction.
 * - Default `tone="dark"` renders `/brand/logo-white-tight.png` on Obsidian `#0E1013` surfaces
 * - `tone="light"` renders `/brand/logo-black-tight.png` on Mineral Paper `#F4F3EF` surfaces
 * - Height: 28px on desktop (`sm:h-7`), 22px compact (`h-[22px]`)
 */
export function BrandLogo({
  alt = "Luiz Castilho",
  tone = "dark",
  size = "default",
}: BrandLogoProps) {
  const src = tone === "light" ? "/brand/logo-black-tight.png" : "/brand/logo-white-tight.png";
  const sizeClass =
    size === "compact" ? "h-[22px] w-auto object-contain" : "h-[22px] w-auto object-contain sm:h-7";

  return (
    <span className="inline-flex items-center">
      <img src={src} alt={alt} width={108} height={28} className={sizeClass} />
    </span>
  );
}
