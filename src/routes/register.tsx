import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Section } from "@/components/site/primitives";
import * as authApi from "@/api/auth";
import { apiErrorMessage } from "@/api/client";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create your account | GlamRide" },
      { name: "description", content: "Join GlamRide and book your first at-home ritual." },
      { property: "og:title", content: "Create your account | GlamRide" },
      { property: "og:description", content: "Join GlamRide and book your first at-home ritual." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || phone.length < 10 || !password) {
      toast.error("Add your name, mobile number and a password");
      return;
    }
    setLoading(true);
    try {
      const check = await authApi.checkMobile(phone);
      if (!check.ok) {
        toast.error("This mobile number is already registered — try signing in instead.");
        return;
      }
      const res = await authApi.registerUser({ name, email, mobile: phone, password });
      if (!res.ok) {
        toast.error(res.message || "Couldn't create your account. Please try again.");
        return;
      }
      toast.success("Account created — verify your mobile to sign in");
      navigate({ to: "/login" });
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Section className="max-w-md">
      <div className="rounded-3xl border border-border bg-card p-8 shadow-lift">
        <span className="grid size-11 place-items-center rounded-2xl bg-gradient-brand text-primary-foreground">
          <Sparkles className="size-5" />
        </span>
        <h1 className="mt-5 text-3xl font-semibold">Create your account</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Join GlamRide and book your first at-home ritual.
        </p>
        <form className="mt-7 space-y-4" onSubmit={submit}>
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
            <Label htmlFor="phone">Mobile number</Label>
            <Input
              id="phone"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-12"
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12"
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12"
            />
          </div>
          <Button
            type="submit"
            size="lg"
            className="h-13 w-full rounded-full text-base"
            disabled={loading}
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : "Create account"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already a member?{" "}
          <Link to="/login" className="font-medium text-primary">
            Sign in
          </Link>
        </p>
      </div>
    </Section>
  );
}
