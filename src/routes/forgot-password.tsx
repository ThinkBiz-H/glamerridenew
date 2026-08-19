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

// The backend has no dedicated password-reset endpoint (confirmed absent —
// see migration notes), so "forgot access" reuses the same OTP flow as
// sign-in: verifying the code on your registered mobile number is treated
// as sufficient proof of ownership to log you back in.
export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your access | GlamRide" },
      {
        name: "description",
        content: "Enter your registered mobile number to receive a one-time code.",
      },
      { property: "og:title", content: "Reset your access | GlamRide" },
      {
        property: "og:description",
        content: "Enter your registered mobile number to receive a one-time code.",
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
      toast.error("Enter your registered mobile number");
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.sendOtp(phone);
      if (!res.ok) {
        toast.error(res.message || "Couldn't send a code. Please try again.");
        return;
      }
      toast.success(res.message || "Code sent");
      navigate({ to: "/otp", search: { phone, mode: "reset" } });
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
        <h1 className="mt-5 text-3xl font-semibold">Reset your access</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter your registered mobile number to receive a one-time code.
        </p>
        <form className="mt-7 space-y-4" onSubmit={submit}>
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
          <Button
            type="submit"
            size="lg"
            className="h-13 w-full rounded-full text-base"
            disabled={loading}
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : "Send code"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Remembered it?{" "}
          <Link to="/login" className="font-medium text-primary">
            Back to sign in
          </Link>
        </p>
      </div>
    </Section>
  );
}
