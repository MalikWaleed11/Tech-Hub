import { LogoMark } from "@/components/site/logo";
import { env } from "@/server/env";
import { SignInButtons } from "./sign-in-buttons";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

export default function SignInPage() {
  const e = env();
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="flex w-full max-w-sm flex-col gap-6 rounded-xl border border-line bg-surface p-8 shadow-2">
        <div className="flex flex-col gap-2">
          <LogoMark className="size-8" />
          <h1 className="text-2xl">Sign in to your admin</h1>
          <p className="text-sm text-ink-2">Only the owner's GitHub account can get in.</p>
        </div>
        <SignInButtons github={Boolean(e.GITHUB_CLIENT_ID)} testLogin={e.ALLOW_TEST_LOGIN} />
      </div>
    </main>
  );
}
