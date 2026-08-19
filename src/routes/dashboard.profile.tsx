import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/store/app-store";
import * as profileApi from "@/api/profile";
import { resolveUserId, apiErrorMessage } from "@/api/client";

export const Route = createFileRoute("/dashboard/profile")({
  head: () => ({
    meta: [
      { title: "Profile & Preferences | GlamRide" },
      { name: "description", content: "Update your name and password." },
      { property: "og:title", content: "Profile & Preferences | GlamRide" },
      { property: "og:description", content: "Keep your details up to date." },
    ],
  }),
  component: Profile,
});

function Profile() {
  const { user, login, logout } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? "");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const uid = resolveUserId(user);
      const res = await profileApi.updateProfile(
        password ? { uid, name, password } : { uid, name },
      );
      if (!res.ok) {
        toast.error(res.message || "Couldn't update your profile.");
        return;
      }
      login({ ...user, name });
      setPassword("");
      toast.success("Profile updated");
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-semibold">Profile</h1>
      <form
        className="mt-8 max-w-lg space-y-4 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
        onSubmit={submit}
      >
        <div>
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-12"
          />
        </div>
        <div>
          <Label htmlFor="phone">Mobile</Label>
          <Input id="phone" value={user?.mobile ?? ""} disabled className="h-12" />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={user?.email ?? ""} disabled className="h-12" />
        </div>
        <div>
          <Label htmlFor="password">New password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Leave blank to keep current password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-12"
          />
        </div>
        <div className="flex gap-3 pt-2">
          <Button type="submit" className="rounded-full" disabled={saving}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : "Save changes"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={() => {
              logout();
              toast.success("Signed out");
              navigate({ to: "/" });
            }}
          >
            Sign out
          </Button>
        </div>
      </form>
    </div>
  );
}
