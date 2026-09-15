import { createFileRoute, Link } from "@tanstack/react-router";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/motifs";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  return (
    <main className="mandala-wash grid min-h-dvh place-items-center px-5 py-10">
      <div className="w-full max-w-sm">
        <Wordmark />
        <h1 className="mt-8 font-display text-3xl font-semibold">Parent sign-in</h1>
        <p className="mt-2 text-sm text-muted">
          Optional. Children can play fully offline without an account. Sign in if you want this
          journey tied to a parent identity.
        </p>
        <div className="mt-6 grid gap-2">
          {authEnabled ? (
            GROK_PROVIDERS.map((p) => (
              <Button
                key={p.providerId}
                variant="outline"
                size="lg"
                className="w-full"
                onClick={() => signIn(p.providerId, { callbackURL: "/home" })}
              >
                Continue with {p.label}
              </Button>
            ))
          ) : (
            <p className="text-sm text-muted">Sign-in is disabled.</p>
          )}
        </div>
        <Button variant="ghost" className="mt-4 w-full" asChild>
          <Link to="/">Back to the yatra</Link>
        </Button>
      </div>
    </main>
  );
}
