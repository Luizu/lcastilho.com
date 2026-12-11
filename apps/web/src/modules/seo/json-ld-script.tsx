import { serializeJsonLd } from "./json-ld";

export interface JsonLdProps {
  readonly data: unknown;
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized JSON-LD payload with `<` escaped as `\u003c`
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
