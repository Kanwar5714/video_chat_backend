import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { isCollegeEmail } from "@campus-connect/shared";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginPage() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && session) return <Navigate to="/app" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isCollegeEmail(email)) {
      setError("Use your official @ccet.ac.in email address.");
      return;
    }

    setSubmitting(true);
    const { error: signError } = await supabase.auth.signInWithPassword({ email, password });
    setSubmitting(false);

    if (signError) {
      setError(signError.message);
      return;
    }
    navigate("/app");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-campus px-4">
      <form onSubmit={onSubmit} className="glass w-full max-w-md rounded-3xl p-8">
        <p className="text-display text-3xl text-ink">Welcome back</p>
        <p className="mt-2 text-sm text-muted">Sign in with your CCET college email.</p>

        <div className="mt-6 space-y-4">
          <div>
            <Label htmlFor="email">College email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@ccet.ac.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-danger">{error}</p>}

        <Button type="submit" className="mt-6 w-full" disabled={submitting}>
          {submitting ? "Signing in…" : "Log in"}
        </Button>

        <p className="mt-4 text-center text-sm text-muted">
          New here?{" "}
          <Link className="text-accent hover:underline" to="/register">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  );
}
