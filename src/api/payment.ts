import { postJson } from "./client";
import type { PaymentGatewayApi } from "@/types/api";

/** POST tcapi/s_paymentgateway.php */
export async function getPaymentGateways() {
  const raw = await postJson<{ Result?: string; data?: PaymentGatewayApi[] }>(
    "tcapi/s_paymentgateway.php",
    {},
  );
  const ok = raw.Result === "true";
  return { ok, message: "", data: raw.data ?? [] };
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

/** Dynamically loads the Razorpay checkout script once, resolves true/false. */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface OpenRazorpayOptions {
  amount: number; // in rupees
  name: string;
  description: string;
  contact: string;
  email?: string;
  onSuccess: (paymentId: string) => void;
  onDismiss?: () => void;
}

/** Opens the Razorpay checkout modal. Caller is responsible for calling loadRazorpayScript() first. */
export function openRazorpayCheckout(options: OpenRazorpayOptions) {
  if (!window.Razorpay) return;
  const rzp = new window.Razorpay({
    amount: Math.round(options.amount * 100),
    currency: "INR",
    name: "GlamRide",
    description: options.description,
    prefill: { contact: options.contact, email: options.email },
    theme: { color: "#e11d48" },
    handler: (response: { razorpay_payment_id: string }) =>
      options.onSuccess(response.razorpay_payment_id),
    modal: { ondismiss: options.onDismiss },
  });
  rzp.open();
}
