import { createPlatformServices, type PlatformServices } from "@portfolio/platform";

const GLOBAL_KEY = "__portfolioPlatformServices__" as const;

type GlobalWithPlatform = typeof globalThis & {
  [GLOBAL_KEY]?: PlatformServices | null;
};

function getGlobalStore(): GlobalWithPlatform {
  return globalThis as GlobalWithPlatform;
}

export function getPlatformServices(): PlatformServices {
  const store = getGlobalStore();
  if (!store[GLOBAL_KEY]) {
    store[GLOBAL_KEY] = createPlatformServices(process.env);
  }
  return store[GLOBAL_KEY];
}

export function resetPlatformServicesForTest(): void {
  getGlobalStore()[GLOBAL_KEY] = null;
}

export function setPlatformServicesForTest(services: PlatformServices): void {
  getGlobalStore()[GLOBAL_KEY] = services;
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "127.0.0.1";
  }
  return headers.get("x-real-ip")?.trim() || "127.0.0.1";
}
