import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Section } from "@/components/site/primitives";
import { useApp } from "@/store/app-store";
import * as authApi from "@/api/auth";
import { apiErrorMessage } from "@/api/client";

const searchSchema = z.object({
  phone: z.string().default(""),
  mode: z.enum(["login", "reset"]).default("login"),
});

export const Route = createFileRoute("/otp")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Verify your number | GlamRide" },
      { name: "description", content: "We've sent a one-time code to your mobile." },
      { property: "og:title", content: "Verify your number | GlamRide" },
      { property: "og:description", content: "We've sent a one-time code to your mobile." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { phone, mode } = Route.useSearch();
  const { login } = useApp();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) {
      toast.error("Missing mobile number — please start over.");
      navigate({ to: "/login" });
      return;
    }
    if (code.length < 4) {
      toast.error("Enter the code we sent you");
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.verifyOtp(phone, code);
      if (!res.ok || !res.data) {
        toast.error(res.message || "That code didn't match. Please try again.");
        return;
      }
      login(res.data);
      toast.success(mode === "reset" ? "Access restored" : "Verified");
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (!phone) return;
    setResending(true);
    try {
      const res = await authApi.sendOtp(phone);
      toast[res.ok ? "success" : "error"](
        res.message || (res.ok ? "Code resent" : "Couldn't resend the code"),
      );
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <Section className="max-w-md">
      <div className="rounded-3xl border border-border bg-card p-8 shadow-lift">
        <span className="grid size-11 place-items-center rounded-2xl bg-gradient-brand text-primary-foreground">
          <Sparkles className="size-5" />
        </span>
        <h1 className="mt-5 text-3xl font-semibold">Verify your number</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {phone ? `We've sent a code to ${phone}.` : "We've sent a code to your mobile."}
        </p>
        <form className="mt-7 space-y-4" onSubmit={submit}>
          <div>
            <Label htmlFor="code">Verification code</Label>
            <Input
              id="code"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="••••••"
              className="h-12 tracking-[0.5em]"
            />
          </div>
          <Button
            type="submit"
            size="lg"
            className="h-13 w-full rounded-full text-base"
            disabled={loading}
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : "Verify & continue"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Didn't get it?{" "}
          <button
            type="button"
            onClick={resend}
            disabled={resending}
            className="font-medium text-primary disabled:opacity-50"
          >
            Resend code
          </button>
        </p>
        <p className="mt-3 text-center text-sm text-muted-foreground">
          <Link to="/login" className="font-medium text-primary">
            Use a different number
          </Link>
        </p>
      </div>
    </Section>
  );
}
