import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2, MailCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/auth")({
  head: () => pageHead("Sign in — TeamFinder", "Sign in or create your TeamFinder account to find teammates."),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/discover", replace: true });
    });
  }, [navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          toast.error(
            error.message.toLowerCase().includes("confirm")
              ? "Please confirm your email first — check your inbox."
              : "Wrong email or password.",
          );
          return;
        }
        await navigate({ to: "/discover", replace: true });
      } else if (mode === "signup") {
        if (password.length < 8) {
          toast.error("Use a password with at least 8 characters.");
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        if (data.session) await navigate({ to: "/discover", replace: true });
        else setNotice(`We sent a confirmation link to ${email}. Open it to finish creating your account.`);
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        setNotice(`If an account exists for ${email}, a password reset link is on its way.`);
      }
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: `${window.location.origin}/auth`,
      });
      if ("error" in result && result.error) {
        toast.error("Google sign-in didn't work. Please try again.");
        return;
      }
      if (!("redirected" in result && result.redirected)) {
        await navigate({ to: "/discover", replace: true });
      }
    } finally {
      setBusy(false);
    }
  };

  const title = mode === "signin" ? "Welcome back" : mode === "signup" ? "Create your account" : "Reset your password";

  return (
    <main className="min-h-dvh bg-arena">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-10">
        <Link to="/" aria-label="TeamFinder home">
          <Logo />
        </Link>
        <h1 className="mt-8 text-3xl font-bold">{title}</h1>

        {notice ? (
          <div className="mt-6 rounded-2xl border border-primary/40 bg-primary/10 p-5">
            <MailCheck className="size-7 text-primary" />
            <p className="mt-3 text-sm">{notice}</p>
            <Button
              variant="outline"
              className="mt-4 h-11 w-full"
              onClick={() => {
                setNotice(null);
                setMode("signin");
              }}
            >
              Back to sign in
            </Button>
          </div>
        ) : (
          <>
            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" required className="h-12" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              {mode !== "forgot" && (
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    required
                    className="h-12"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              )}
              <Button type="submit" disabled={busy} className="h-12 w-full bg-neon text-base font-bold text-primary-foreground shadow-glow">
                {busy && <Loader2 className="animate-spin" />}
                {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
              </Button>
            </form>

            {mode !== "forgot" && (
              <>
                <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
                </div>
                <Button type="button" variant="outline" disabled={busy} onClick={google} className="h-12 w-full text-base">
                  Continue with Google
                </Button>
              </>
            )}

            <div className="mt-6 space-y-2 text-center text-sm text-muted-foreground">
              {mode === "signin" && (
                <>
                  <p>
                    New here?{" "}
                    <button type="button" className="font-semibold text-primary" onClick={() => setMode("signup")}>
                      Create an account
                    </button>
                  </p>
                  <p>
                    <button type="button" className="font-semibold text-primary" onClick={() => setMode("forgot")}>
                      Forgot password?
                    </button>
                  </p>
                </>
              )}
              {mode !== "signin" && (
                <p>
                  Already have an account?{" "}
                  <button type="button" className="font-semibold text-primary" onClick={() => setMode("signin")}>
                    Sign in
                  </button>
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
