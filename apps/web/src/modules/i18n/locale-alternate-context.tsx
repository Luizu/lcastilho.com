"use client";

import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import type { TranslatedArticle } from "./locale-navigation";

interface LocaleAlternateContextValue {
  readonly alternate: TranslatedArticle | null;
  readonly setAlternate: (alternate: TranslatedArticle | null) => void;
}

const LocaleAlternateContext = createContext<LocaleAlternateContextValue>({
  alternate: null,
  setAlternate: () => {},
});

export function LocaleAlternateProvider({ children }: { readonly children: ReactNode }) {
  const [alternate, setAlternate] = useState<TranslatedArticle | null>(null);
  return (
    <LocaleAlternateContext.Provider value={{ alternate, setAlternate }}>
      {children}
    </LocaleAlternateContext.Provider>
  );
}

export function useLocaleAlternate(): TranslatedArticle | null {
  return useContext(LocaleAlternateContext).alternate;
}

export function LocaleAlternateSync({
  alternate,
}: {
  readonly alternate: TranslatedArticle | null;
}) {
  const { setAlternate } = useContext(LocaleAlternateContext);

  useEffect(() => {
    setAlternate(alternate);
    return () => setAlternate(null);
  }, [alternate, setAlternate]);

  return null;
}
