import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";

export function SettingsPage() {
  const { profile, signOut } = useAuth();

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.18em] text-accent">Settings</p>
        <h1 className="text-display mt-2 text-4xl text-ink">Account</h1>
      </div>
      <div className="glass space-y-3 rounded-3xl p-6">
        <p className="text-sm text-muted">Signed in as</p>
        <p className="font-medium text-ink">{profile?.email}</p>
        <p className="text-xs text-muted">
          Email is never shown on your public profile or during video matches.
        </p>
        <Button variant="danger" onClick={() => void signOut()}>
          Sign out
        </Button>
      </div>
    </div>
  );
}
