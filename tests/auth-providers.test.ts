import { describe, expect, it, vi } from "vitest";
import { enabledProviders, providersFromSettings } from "@/lib/auth-providers";

describe("providersFromSettings", () => {
  it("lists only providers turned on, Google first", () => {
    expect(providersFromSettings({ external: { github: true, google: true, email: true } })).toEqual(["google", "github"]);
    expect(providersFromSettings({ external: { github: true, google: false } })).toEqual(["github"]);
    expect(providersFromSettings({ external: { google: "true" } })).toEqual([]);
    expect(providersFromSettings(null)).toEqual([]);
  });
});

describe("enabledProviders", () => {
  const env = { url: "https://project.supabase.example", key: "publishable-placeholder" };
  it("asks Supabase's public settings endpoint with the publishable key", async () => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify({ external: { github: true, google: true } }), { status: 200 }));
    expect(await enabledProviders(env, fetchImpl as unknown as typeof fetch)).toEqual(["google", "github"]);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://project.supabase.example/auth/v1/settings");
    expect((init.headers as Record<string, string>).apikey).toBe("publishable-placeholder");
  });
  it("falls back to GitHub, never to no button, when Supabase can't answer", async () => {
    expect(await enabledProviders(env, (async () => new Response("", { status: 500 })) as unknown as typeof fetch)).toEqual(["github"]);
    expect(await enabledProviders(env, (async () => { throw new Error("offline"); }) as unknown as typeof fetch)).toEqual(["github"]);
    expect(await enabledProviders(env, (async () => new Response(JSON.stringify({ external: {} }))) as unknown as typeof fetch)).toEqual(["github"]);
    expect(await enabledProviders({}, vi.fn() as unknown as typeof fetch)).toEqual(["github"]);
  });
});
