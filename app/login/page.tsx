import { Suspense } from "react";
import { connection } from "next/server";
import { PROVIDER_LABELS, enabledProviders } from "@/lib/auth-providers";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in · Group Trip Planner" };

// Asks Supabase at request time which providers are on, so turning Google on
// in the dashboard shows its button without a redeploy.
async function Providers() {
  await connection();
  const providers = await enabledProviders();
  const names = providers.map((p) => PROVIDER_LABELS[p]);
  return (
    <>
      <p className="text-zinc-600 dark:text-zinc-400">
        Sign in with your {names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}`} account.
        Everyone on the trip needs one; it&apos;s free.
      </p>
      <LoginForm providers={providers} />
    </>
  );
}

export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-24 dark:bg-black">
      <div className="flex w-full max-w-sm flex-col gap-6 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Sign in
        </h1>
        <Suspense fallback={<p className="text-zinc-500" aria-busy="true">Loading sign-in options…</p>}>
          <Providers />
        </Suspense>
      </div>
    </main>
  );
}
