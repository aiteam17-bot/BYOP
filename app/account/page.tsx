import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LegacyDemoCleanup } from "@/components/legacy-demo-cleanup";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { inputClass, labelClass, smallPrimaryButton } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { saveName } from "./actions";

export const metadata = { title: "Account · Group Trip Planner" };

async function signOut() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

async function AccountDetails() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/account");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw new Error("Could not load your profile");
  const anonymous = Boolean(user.is_anonymous);

  return (
    <>
      <ActionForm action={saveName} className="flex w-full max-w-sm flex-col gap-3 text-left" ariaLabel="Your name">
        <label className={labelClass}>
          Your name (what the group sees)
          <input name="name" required maxLength={60} defaultValue={profile?.display_name ?? ""} className={inputClass} />
        </label>
        <div>
          <SubmitButton className={smallPrimaryButton} pendingText="Saving…">
            Save name
          </SubmitButton>
        </div>
      </ActionForm>
      {anonymous ? (
        <p className="max-w-sm text-sm text-zinc-600 dark:text-zinc-400">
          No sign-in needed. Your trips are kept for this browser; clearing its site data starts fresh.
        </p>
      ) : (
        user.email && <p className="text-base text-zinc-500">{user.email}</p>
      )}
      <Link href="/trips" className="text-base text-zinc-700 underline dark:text-zinc-300">
        Go to your trips
      </Link>
      {!anonymous && (
        <form action={signOut}>
          <button
            type="submit"
            className="rounded-full border border-zinc-300 px-6 py-2 text-base font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900"
          >
            Sign out
          </button>
        </form>
      )}
    </>
  );
}

export default function AccountPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-zinc-50 px-6 py-24 text-center dark:bg-black">
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
        Your account
      </h1>
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <AccountDetails />
      </Suspense>
      <div className="mt-6 w-full max-w-md border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <LegacyDemoCleanup />
      </div>
    </main>
  );
}
