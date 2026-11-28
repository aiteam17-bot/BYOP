// Which sign-in buttons to show: only providers that are actually turned on
// in Supabase (Authentication -> Sign In / Providers). Read from Supabase's
// public auth settings endpoint with the publishable key, so a button never
// appears for a provider that would fail.

export const PROVIDERS = ["google", "github"] as const;
export type Provider = (typeof PROVIDERS)[number];

export const PROVIDER_LABELS: Record<Provider, string> = {
  google: "Google",
  github: "GitHub",
};

/** Pure: the enabled providers in our display order, from a settings response. */
export function providersFromSettings(settings: unknown): Provider[] {
  const external = (settings as { external?: Record<string, unknown> } | null)?.external;
  if (!external || typeof external !== "object") return [];
  return PROVIDERS.filter((p) => external[p] === true);
}

/**
 * Enabled providers. If Supabase can't be reached, fall back to GitHub (the
 * provider that has always been configured) so sign-in is never hidden.
 */
export async function enabledProviders(
  env: { url?: string; key?: string } = {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  },
  fetchImpl: typeof fetch = fetch,
): Promise<Provider[]> {
  if (!env.url || !env.key) return ["github"];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetchImpl(`${env.url}/auth/v1/settings`, {
      headers: { apikey: env.key },
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) return ["github"];
    const list = providersFromSettings(await res.json());
    return list.length > 0 ? list : ["github"];
  } catch {
    return ["github"];
  } finally {
    clearTimeout(timer);
  }
}
