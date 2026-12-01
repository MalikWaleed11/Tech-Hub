"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";

export function SignInButtons({ github, testLogin }: { github: boolean; testLogin: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("admin@test.local");
  const [password, setPassword] = useState("");

  return (
    <div className="flex flex-col gap-4">
      {github ? (
        <Button
          size="lg"
          loading={busy}
          onClick={async () => {
            setBusy(true);
            setError(null);
            const r = await authClient.signIn.social({ provider: "github", callbackURL: "/admin" });
            if (r.error) {
              setBusy(false);
              setError("GitHub sign-in didn't work. Only the owner's account is allowed.");
            }
          }}
        >
          Continue with GitHub
        </Button>
      ) : (
        <p className="rounded-md bg-warning-soft p-3 text-sm">
          GitHub sign-in isn't set up yet. Add GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET and ADMIN_GITHUB_ID (see
          README).
        </p>
      )}
      {testLogin ? (
        <form
          className="flex flex-col gap-3 border-t border-line pt-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const r = await authClient.signIn.email({ email, password });
            setBusy(false);
            if (r.error) setError("Wrong email or password.");
            else router.push("/admin");
          }}
        >
          <p className="text-xs font-semibold text-warning">Test login (local development only)</p>
          <Field label="Email">
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              autoComplete="username"
            />
          </Field>
          <Field label="Password">
            <Input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              autoComplete="current-password"
            />
          </Field>
          <Button type="submit" variant="secondary" loading={busy}>
            Sign in with test account
          </Button>
        </form>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
