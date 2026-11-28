"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { primaryButton, secondaryButton } from "@/components/ui";
import { PROVIDER_LABELS, type Provider } from "@/lib/auth-providers";

// OAuth sign-in only (Google, GitHub: whichever are turned on in Supabase).
// Email sign-in links would depend on Supabase's default email sender, which
// is rate limited and not meant for real sign-ups, so it is not offered.
export function LoginForm({ providers }: { providers: Provider[] }) {
  const searchParams = useSearchParams();
  const failed = searchParams.get("error") !== null;
  const [status, setStatus] = useState<{ kind: "idle" } | { kind: "opening"; provider: Provider } | { kind: "error"; message: string }>({
    kind: "idle",
  });

  // Supabase sends the browser to the provider, the provider back to
  // Supabase, and Supabase to /auth/callback with a one-time ?code=. That
  // exact callback URL must be in Supabase > Authentication > URL
  // Configuration > Redirect URLs.
  async function signIn(provider: Provider) {
    setStatus({ kind: "opening", provider });
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) throw error;
      // On success the browser is already on its way to the provider.
    } catch (err) {
      setStatus({
        kind: "error",
        message: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  return (
    <div className="flex w-full flex-col gap-3">
      {failed && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          Sign-in did not finish. Please try again.
        </p>
      )}
      {providers.map((p, i) => (
        <button
          key={p}
          type="button"
          onClick={() => signIn(p)}
          disabled={status.kind === "opening"}
          aria-busy={status.kind === "opening" && status.provider === p ? true : undefined}
          className={`${i === 0 ? primaryButton : secondaryButton} w-full`}
        >
          {status.kind === "opening" && status.provider === p ? `Opening ${PROVIDER_LABELS[p]}…` : `Continue with ${PROVIDER_LABELS[p]}`}
        </button>
      ))}
      {status.kind === "error" && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {status.message}
        </p>
      )}
    </div>
  );
}
