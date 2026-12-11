"use client";

import { createContext, type ReactNode, useContext, useEffect, useState } from "react";

interface LocaleAlternateContextValue {
  readonly alternateHref: string | null;
  readonly setAlternateHref: (href: string | null) => void;
}

const LocaleAlternateContext = createContext<LocaleAlternateContextValue>({
  alternateHref: null,
  setAlternateHref: () => {},
});

export function LocaleAlternateProvider({ children }: { readonly children: ReactNode }) {
  const [alternateHref, setAlternateHref] = useState<string | null>(null);
  return (
    <LocaleAlternateContext.Provider value={{ alternateHref, setAlternateHref }}>
      {children}
    </LocaleAlternateContext.Provider>
  );
}

export function useLocaleAlternateHref(): string | null {
  return useContext(LocaleAlternateContext).alternateHref;
}

export function LocaleAlternateSync({ href }: { readonly href: string | null }) {
  const { setAlternateHref } = useContext(LocaleAlternateContext);

  useEffect(() => {
    setAlternateHref(href);
    return () => setAlternateHref(null);
  }, [href, setAlternateHref]);

  return null;
}
