import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-campus">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <p className="text-display text-2xl text-ink">Campus Connect</p>
        <div className="flex items-center gap-2">
          <Link to="/login">
            <Button variant="ghost" size="sm">
              Log in
            </Button>
          </Link>
          <Link to="/register">
            <Button size="sm">Join with CCET email</Button>
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 pb-20 pt-10 md:grid-cols-2 md:items-center md:pt-16">
        <div>
          <p className="mb-3 text-sm uppercase tracking-[0.2em] text-accent">CCET exclusive</p>
          <h1 className="text-display text-5xl leading-[1.05] text-ink md:text-6xl">
            Your Campus.
            <br />
            <span className="italic text-accent-2">Your People.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
            Random live video conversations with verified students from Chandigarh College of
            Engineering and Technology — across departments and years.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register">
              <Button size="lg">Start Connecting</Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="secondary">
                I already have an account
              </Button>
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="glass relative overflow-hidden rounded-3xl p-6 shadow-[0_30px_80px_-40px_rgba(124,140,255,0.55)]">
            <div className="aspect-[4/5] rounded-2xl bg-gradient-to-br from-navy-700 via-navy-800 to-navy-950 p-5">
              <div className="flex h-full flex-col justify-between">
                <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                  <p className="text-xs text-muted">Live match</p>
                  <p className="mt-1 text-lg font-medium">CSE ↔ Mechanical</p>
                  <p className="text-sm text-muted">3rd Year · Hackathons · Music</p>
                </div>
                <div className="space-y-3">
                  <div className="h-2 w-2/3 rounded-full bg-accent/40" />
                  <div className="h-2 w-1/2 rounded-full bg-accent-2/30" />
                  <div className="flex gap-2">
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs">Mute</span>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs">Next</span>
                    <span className="rounded-full bg-danger/20 px-3 py-1 text-xs text-danger">End</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
