import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function VerifyEmailPage() {
  const location = useLocation();
  const email = (location.state as { email?: string } | null)?.email;

  return (
    <div className="flex min-h-screen items-center justify-center bg-campus px-4">
      <div className="glass w-full max-w-md rounded-3xl p-8 text-center">
        <p className="text-display text-3xl text-ink">Check your inbox</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          We sent a verification link{email ? ` to ${email}` : ""}. Confirm your college email to
          unlock Campus Connect.
        </p>
        <Link to="/login" className="mt-6 inline-block">
          <Button>Back to login</Button>
        </Link>
      </div>
    </div>
  );
}
