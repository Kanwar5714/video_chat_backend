import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ACADEMIC_YEARS, DEPARTMENTS, isCollegeEmail } from "@campus-connect/shared";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function RegisterPage() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState<(typeof DEPARTMENTS)[number]>(DEPARTMENTS[0]);
  const [academicYear, setAcademicYear] = useState<(typeof ACADEMIC_YEARS)[number]>(ACADEMIC_YEARS[0]);
  const [bio, setBio] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && session) return <Navigate to="/app" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isCollegeEmail(email)) {
      setError("Registration is limited to @ccet.ac.in email addresses.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    const { data, error: signError } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          display_name: displayName.trim(),
          department,
          academic_year: academicYear,
          bio: bio.trim() || null,
        },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    setSubmitting(false);

    if (signError) {
      setError(signError.message);
      return;
    }

    if (data.session) {
      navigate("/app");
      return;
    }

    navigate("/verify-email", { state: { email } });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-campus px-4 py-10">
      <form onSubmit={onSubmit} className="glass w-full max-w-lg rounded-3xl p-8">
        <p className="text-display text-3xl text-ink">Join Campus Connect</p>
        <p className="mt-2 text-sm text-muted">Verified CCET students only.</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="email">College email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@ccet.ac.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>
          <div>
            <Label htmlFor="department">Department</Label>
            <select
              id="department"
              className="h-11 w-full rounded-xl border border-white/10 bg-navy-900/80 px-3 text-ink outline-none focus:border-accent/50"
              value={department}
              onChange={(e) => setDepartment(e.target.value as (typeof DEPARTMENTS)[number])}
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="year">Academic year</Label>
            <select
              id="year"
              className="h-11 w-full rounded-xl border border-white/10 bg-navy-900/80 px-3 text-ink outline-none focus:border-accent/50"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value as (typeof ACADEMIC_YEARS)[number])}
            >
              {ACADEMIC_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="bio">Short introduction (optional)</Label>
            <textarea
              id="bio"
              className="min-h-24 w-full rounded-xl border border-white/10 bg-navy-900/80 px-3 py-2 text-ink outline-none focus:border-accent/50"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={500}
            />
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-danger">{error}</p>}

        <Button type="submit" className="mt-6 w-full" disabled={submitting}>
          {submitting ? "Creating account…" : "Create account"}
        </Button>

        <p className="mt-4 text-center text-sm text-muted">
          Already registered?{" "}
          <Link className="text-accent hover:underline" to="/login">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
