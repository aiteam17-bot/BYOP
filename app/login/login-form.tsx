"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { safeNextPath } from "@/lib/auth-redirect";
import { createClient } from "@/lib/supabase/client";
import { primaryButton } from "@/components/ui";

// No sign-in step. On first visit the browser gets its own private Supabase
// session (an anonymous user), so trip membership and the database's
// row-level security keep working exactly as before. The session lives in
// this browser: clearing site data starts a new, empty one.
export function StartSession() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next")) ?? "/trips";
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  async function start() {
    setError(null);
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        const { error: e } = await supabase.auth.signInAnonymously();
        if (e) throw e;
      }
      router.replace(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) {
    return (
      <div className="flex w-full flex-col gap-3">
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          Couldn&apos;t open the app: {error}
        </p>
        <button type="button" onClick={() => void start()} className={`${primaryButton} w-full`}>
          Try again
        </button>
      </div>
    );
  }
  return (
    <p role="status" aria-busy="true" className="text-zinc-600 dark:text-zinc-400">
      Opening your trips…
    </p>
  );
}
