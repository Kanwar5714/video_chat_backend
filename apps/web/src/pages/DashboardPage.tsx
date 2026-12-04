import { Link } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";

export function DashboardPage() {
  const { profile } = useAuth();

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.18em] text-accent">Home</p>
        <h1 className="text-display mt-2 text-4xl text-ink">
          Hey{profile?.displayName ? `, ${profile.displayName.split(" ")[0]}` : ""}.
        </h1>
        <p className="mt-2 max-w-xl text-muted">
          Meet students outside your usual circle. Start a random video conversation with someone
          from CCET.
        </p>
      </div>

      <div className="glass rounded-3xl p-6 md:p-8">
        <p className="text-lg font-medium text-ink">Ready when you are</p>
        <p className="mt-2 text-sm text-muted">
          Camera and microphone permission will be requested before matchmaking.
        </p>
        <Link to="/app/connect" className="mt-5 inline-block">
          <Button size="lg">Start Connecting</Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { title: "College", value: "CCET" },
          { title: "Department", value: profile?.department ?? "—" },
          { title: "Year", value: profile?.academicYear ?? "—" },
        ].map((card) => (
          <div key={card.title} className="glass rounded-2xl p-4">
            <p className="text-xs uppercase tracking-wide text-muted">{card.title}</p>
            <p className="mt-2 text-sm font-medium text-ink">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
