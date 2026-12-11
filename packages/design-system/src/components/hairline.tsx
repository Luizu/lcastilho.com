export interface HairlineProps {
  readonly className?: string;
}

export function Hairline({ className = "" }: HairlineProps) {
  return <hr className={`border-0 border-t border-line-subtle ${className}`} />;
}
