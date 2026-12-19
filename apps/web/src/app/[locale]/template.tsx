import type { ReactNode } from "react";
export default function PageTemplate({ children }: { readonly children: ReactNode }) {
  return <div className="route-arrival min-w-0 flex-1">{children}</div>;
}
