export function isAllowedAccount(
  provider: string | undefined,
  id: string | undefined,
  allowed: string | undefined,
): boolean {
  return provider === "github" && Boolean(allowed && /^[0-9]+$/.test(allowed) && id === allowed);
}

export function isDemoRequest(
  environment: string | undefined,
  flag: string | undefined,
  host: string | null,
): boolean {
  return (
    environment === "development" && flag === "1" && /^127\.0\.0\.1(?::[0-9]+)?$/.test(host ?? "")
  );
}

export function isTrustedMutation(
  requestOrigin: string | null,
  configuredOrigin: string | undefined,
): boolean {
  if (!requestOrigin || !configuredOrigin) return false;
  try {
    const expected = new URL(configuredOrigin);
    return configOriginIsValid(expected) && requestOrigin === expected.origin;
  } catch {
    return false;
  }
}

function configOriginIsValid(url: URL): boolean {
  return (
    !url.username &&
    !url.password &&
    url.pathname === "/" &&
    !url.search &&
    !url.hash &&
    (url.protocol === "https:" || (url.protocol === "http:" && url.hostname === "127.0.0.1"))
  );
}
