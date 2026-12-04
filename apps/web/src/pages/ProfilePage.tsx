import { FormEvent, useEffect, useState } from "react";
import { ACADEMIC_YEARS, DEPARTMENTS } from "@campus-connect/shared";
import { useAuth } from "@/auth/AuthProvider";
import { fetchInterests, updateMyProfile, type Interest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProfilePage() {
  const { profile, refreshProfile } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [department, setDepartment] = useState<(typeof DEPARTMENTS)[number]>(DEPARTMENTS[0]);
  const [academicYear, setAcademicYear] = useState<(typeof ACADEMIC_YEARS)[number]>(ACADEMIC_YEARS[0]);
  const [bio, setBio] = useState("");
  const [isDiscoverable, setIsDiscoverable] = useState(true);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [selectedInterestIds, setSelectedInterestIds] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName);
    if (profile.department && (DEPARTMENTS as readonly string[]).includes(profile.department)) {
      setDepartment(profile.department as (typeof DEPARTMENTS)[number]);
    }
    if (profile.academicYear && (ACADEMIC_YEARS as readonly string[]).includes(profile.academicYear)) {
      setAcademicYear(profile.academicYear as (typeof ACADEMIC_YEARS)[number]);
    }
    setBio(profile.bio ?? "");
    setIsDiscoverable(profile.isDiscoverable);
  }, [profile]);

  useEffect(() => {
    void fetchInterests()
      .then((list) => {
        setInterests(list);
        if (profile?.interests?.length) {
          const ids = list.filter((i) => profile.interests.includes(i.label)).map((i) => i.id);
          setSelectedInterestIds(ids);
        }
      })
      .catch(() => setInterests([]));
  }, [profile?.interests]);

  function toggleInterest(id: string) {
    setSelectedInterestIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 20),
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await updateMyProfile({
        displayName,
        department,
        academicYear,
        bio,
        isDiscoverable,
        interestIds: selectedInterestIds,
      });
      await refreshProfile();
      setMessage("Profile saved.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.18em] text-accent">Profile</p>
        <h1 className="text-display mt-2 text-4xl text-ink">Your student profile</h1>
        <p className="mt-2 text-sm text-muted">
          Your college email stays private. Only the details below are shown to matches.
        </p>
      </div>

      <form onSubmit={onSubmit} className="glass space-y-4 rounded-3xl p-6">
        <div>
          <Label htmlFor="name">Display name</Label>
          <Input id="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="department">Department</Label>
            <select
              id="department"
              className="h-11 w-full rounded-xl border border-white/10 bg-navy-900/80 px-3 text-ink"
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
              className="h-11 w-full rounded-xl border border-white/10 bg-navy-900/80 px-3 text-ink"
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
        </div>
        <div>
          <Label htmlFor="bio">Bio</Label>
          <textarea
            id="bio"
            className="min-h-28 w-full rounded-xl border border-white/10 bg-navy-900/80 px-3 py-2 text-ink"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={500}
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={isDiscoverable}
            onChange={(e) => setIsDiscoverable(e.target.checked)}
          />
          Allow others in my college to discover my profile
        </label>

        <div>
          <p className="mb-2 text-sm text-muted">Interests</p>
          <div className="flex flex-wrap gap-2">
            {interests.map((interest) => {
              const active = selectedInterestIds.includes(interest.id);
              return (
                <button
                  key={interest.id}
                  type="button"
                  onClick={() => toggleInterest(interest.id)}
                  className={`rounded-full border px-3 py-1 text-xs transition ${
                    active
                      ? "border-accent/50 bg-accent/15 text-ink"
                      : "border-white/10 bg-navy-900 text-muted hover:text-ink"
                  }`}
                >
                  {interest.label}
                </button>
              );
            })}
            {interests.length === 0 && (
              <p className="text-xs text-muted">Interests load from the API after Supabase is configured.</p>
            )}
          </div>
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}
        {message && <p className="text-sm text-success">{message}</p>}

        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save profile"}
        </Button>
      </form>
    </div>
  );
}
