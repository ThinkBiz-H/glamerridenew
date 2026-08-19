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

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in | GlamRide" },
      {
        name: "description",
        content: "Enter your mobile number and we'll send a one-time password.",
      },
      { property: "og:title", content: "Sign in | GlamRide" },
      {
        property: "og:description",
        content: "Enter your mobile number and we'll send a one-time password.",
      },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) {
      toast.error("Enter a valid 10-digit number");
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.sendOtp(phone);
      if (!res.ok) {
        toast.error(res.message || "Couldn't send OTP. Please try again.");
        return;
      }
      toast.success(res.message || `OTP sent to ${phone}`);
      navigate({ to: "/otp", search: { phone, mode: "login" } });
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
        <h1 className="mt-5 text-3xl font-semibold">Sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter your mobile number and we'll send a one-time password.
        </p>
        <form className="mt-7 space-y-4" onSubmit={submit}>
          <div>
            <Label htmlFor="phone">Mobile number</Label>
            <Input
              id="phone"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="98765 43210"
              className="h-12"
            />
          </div>
          <Button
            type="submit"
            size="lg"
            className="h-13 w-full rounded-full text-base"
            disabled={loading}
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : "Send OTP"}
          </Button>
        </form>
        <p className="mt-3 text-center text-sm text-muted-foreground">
          <Link to="/forgot-password" className="font-medium text-primary">
            Forgot access?
          </Link>
        </p>
        <p className="mt-3 text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link to="/register" className="font-medium text-primary">
            Create an account
          </Link>
        </p>
      </div>
    </Section>
  );
}
