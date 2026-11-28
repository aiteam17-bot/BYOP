import { Suspense } from "react";
import { StartSession } from "./login-form";

export const metadata = { title: "Group Trip Planner" };

// Kept at /login so every existing "not signed in" redirect lands here; it
// no longer asks anyone to sign in.
export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-24 dark:bg-black">
      <div className="flex w-full max-w-sm flex-col gap-6 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">Group Trip Planner</h1>
        <Suspense fallback={<p className="text-zinc-500">Opening your trips…</p>}>
          <StartSession />
        </Suspense>
      </div>
    </main>
  );
}
