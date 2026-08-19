import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, ChevronLeft, Banknote, Tag, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Section, EmptyState } from "@/components/site/primitives";
import { experts, inr, offers } from "@/data/catalog";
import { useApp } from "@/store/app-store";
import { useTimeSlots, usePaymentGateways } from "@/hooks/use-booking";
import { loadRazorpayScript, openRazorpayCheckout } from "@/api/payment";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Choose Expert, Slot & Pay | GlamRide" },
      {
        name: "description",
        content:
          "Pick your expert, date, time and address, apply a coupon and confirm your at-home beauty appointment securely.",
      },
      { property: "og:title", content: "Checkout | GlamRide" },
      {
        property: "og:description",
        content: "Choose your expert, slot and address, then confirm in seconds.",
      },
    ],
  }),
  component: Checkout,
});

const steps = ["Expert", "Date & time", "Address", "Payment"];
function buildDays() {
  return Array.from({ length: 10 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });
}
const days = buildDays();
const firstDay = days[0] ?? new Date();

function Checkout() {
  const {
    user,
    cart,
    cartLoading,
    cartTotal,
    addresses,
    addAddress,
    placeBooking,
    lastCategoryId,
  } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [expertId, setExpertId] = useState<string | null>(null);
  const [date, setDate] = useState(firstDay.toISOString().slice(0, 10));
  const [slot, setSlot] = useState<string>("");
  const [addressId, setAddressId] = useState(addresses[0]?.id ?? "");
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<string>("cash");
  const [placing, setPlacing] = useState(false);
  const [newAddr, setNewAddr] = useState({
    hno: "",
    landmark: "",
    address: "",
    city: "",
    pincode: "",
  });

  const { slots, isLoading: slotsLoading } = useTimeSlots(lastCategoryId);
  const { gateways } = usePaymentGateways();

  useEffect(() => {
    if (!slot && slots.length && slots[0]) setSlot(slots[0].time);
  }, [slots, slot]);

  useEffect(() => {
    const first = addresses[0];
    if (!addressId && first?.id) setAddressId(first.id);
  }, [addresses, addressId]);

  const fee = 49;
  const total = Math.max(0, cartTotal + fee - discount);

  if (!user) {
    return (
      <Section>
        <EmptyState
          title="Sign in to check out"
          body="Create an account or sign in to confirm your appointment."
          action={
            <Button asChild size="lg" className="rounded-full">
              <Link to="/login">Sign in</Link>
            </Button>
          }
        />
      </Section>
    );
  }

  if (!cartLoading && cart.length === 0) {
    return (
      <Section>
        <EmptyState
          title="Nothing to check out"
          body="Add a service to your bag to continue booking."
          action={
            <Button asChild size="lg" className="rounded-full">
              <Link to="/services">Browse services</Link>
            </Button>
          }
        />
      </Section>
    );
  }

  const applyCoupon = () => {
    const found = offers.find((o) => o.code.toLowerCase() === coupon.trim().toLowerCase());
    if (!found) {
      toast.error("That coupon isn't valid");
      return;
    }
    setDiscount(Math.min(Math.round(cartTotal * found.discount), found.cap));
    toast.success(`${found.code} applied`);
  };

  const finalizeBooking = async (transactionId?: string) => {
    const address = addresses.find((a) => a.id === addressId);
    if (!address) {
      toast.error("Please choose a delivery address");
      return;
    }
    if (!slot) {
      toast.error("Please choose a time slot");
      return;
    }
    setPlacing(true);
    const booking = await placeBooking({
      childServiceIds: cart.map((c) => c.product_id),
      mainServiceId: cart[0]?.product_id ?? "",
      date,
      slot,
      address,
      paymentStatus: transactionId ? "Online" : "Cash",
      ...(transactionId ? { transactionId } : {}),
      finalAmount: total,
    });
    setPlacing(false);
    if (booking?.id) {
      navigate({ to: "/booking/$bookingId", params: { bookingId: String(booking.id) } });
    } else {
      toast.error("We couldn't confirm your booking. Please try again.");
    }
  };

  const confirm = async () => {
    if (paymentMethod === "cash") {
      await finalizeBooking();
      return;
    }
    // Any non-cash gateway goes through Razorpay, mirroring OLD's checkout.
    const loaded = await loadRazorpayScript();
    if (!loaded) {
      toast.error("Couldn't load the payment gateway. Please try again.");
      return;
    }
    openRazorpayCheckout({
      amount: total,
      name: "Appointment",
      description: `GlamRide booking for ${date} ${slot}`,
      contact: user.mobile,
      email: user.email,
      onSuccess: (paymentId) => finalizeBooking(paymentId),
    });
  };

  return (
    <Section>
      <Link
        to="/cart"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" /> Back to bag
      </Link>
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Confirm your appointment</h1>

      <ol className="mt-8 flex flex-wrap gap-2">
        {steps.map((s, i) => (
          <li
            key={s}
            className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium ${i === step ? "border-primary bg-primary text-primary-foreground" : i < step ? "border-border bg-secondary" : "border-border text-muted-foreground"}`}
          >
            {i < step ? <Check className="size-4" /> : <span>{i + 1}</span>} {s}
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35 }}
          className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
        >
          {step === 0 && (
            <div>
              <h2 className="text-xl font-semibold">Select a professional</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Or let us auto-match the best available specialist.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button
                  onClick={() => setExpertId(null)}
                  className={`rounded-2xl border p-4 text-left ${expertId === null ? "border-primary bg-secondary" : "border-border"}`}
                >
                  <p className="font-semibold">Auto-match for me</p>
                  <p className="text-sm text-muted-foreground">
                    Highest-rated expert free at your slot
                  </p>
                </button>
                {experts.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => setExpertId(e.id)}
                    className={`rounded-2xl border p-4 text-left ${expertId === e.id ? "border-primary bg-secondary" : "border-border"}`}
                  >
                    <p className="font-semibold">{e.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {e.role} · {e.rating} ★
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-xl font-semibold">Pick a date & time</h2>
              <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
                {days.map((d) => {
                  const v = d.toISOString().slice(0, 10);
                  return (
                    <button
                      key={v}
                      onClick={() => setDate(v)}
                      className={`min-w-18 shrink-0 rounded-2xl border px-4 py-3 text-center ${date === v ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
                    >
                      <span className="block text-xs">
                        {d.toLocaleDateString("en-IN", { weekday: "short" })}
                      </span>
                      <span className="block text-lg font-semibold">{d.getDate()}</span>
                      <span className="block text-xs">
                        {d.toLocaleDateString("en-IN", { month: "short" })}
                      </span>
                    </button>
                  );
                })}
              </div>
              <h3 className="mt-8 text-base font-semibold">Available slots</h3>
              {slotsLoading ? (
                <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" /> Loading slots…
                </div>
              ) : slots.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  No slots available for this selection yet — try another date.
                </p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  {slots.map((s) => (
                    <button
                      key={s.time}
                      disabled={s.available === false}
                      onClick={() => setSlot(s.time)}
                      className={`rounded-full border px-5 py-2.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 ${slot === s.time ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
                    >
                      {s.time}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-xl font-semibold">Where should we come?</h2>
              <div className="mt-6 space-y-3">
                {addresses.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setAddressId(a.id ?? "")}
                    className={`block w-full rounded-2xl border p-4 text-left ${addressId === a.id ? "border-primary bg-secondary" : "border-border"}`}
                  >
                    <p className="font-semibold">{a.landmark || a.city}</p>
                    <p className="text-sm text-muted-foreground">
                      {a.address}, {a.city} — {a.pincode}
                    </p>
                  </button>
                ))}
                {addresses.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    You haven't saved an address yet — add one below.
                  </p>
                )}
              </div>
              <div className="mt-8 rounded-2xl border border-dashed border-border p-5">
                <h3 className="text-base font-semibold">Add a new address</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="hno">House / flat no.</Label>
                    <Input
                      id="hno"
                      value={newAddr.hno}
                      onChange={(e) => setNewAddr({ ...newAddr, hno: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="landmark">Landmark</Label>
                    <Input
                      id="landmark"
                      value={newAddr.landmark}
                      onChange={(e) => setNewAddr({ ...newAddr, landmark: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="address">Street address</Label>
                    <Input
                      id="address"
                      value={newAddr.address}
                      onChange={(e) => setNewAddr({ ...newAddr, address: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={newAddr.city}
                      onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="pin">Pincode</Label>
                    <Input
                      id="pin"
                      value={newAddr.pincode}
                      onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                    />
                  </div>
                </div>
                <Button
                  className="mt-4 rounded-full"
                  variant="outline"
                  onClick={async () => {
                    if (!newAddr.address || !newAddr.city || !newAddr.pincode) {
                      toast.error("Add a street, city and pincode");
                      return;
                    }
                    const saved = await addAddress(newAddr);
                    if (saved?.id) setAddressId(saved.id);
                    setNewAddr({ hno: "", landmark: "", address: "", city: "", pincode: "" });
                    toast.success("Address saved");
                  }}
                >
                  Save address
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-xl font-semibold">Apply a coupon</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                <Input
                  placeholder="Enter code e.g. GLAM20"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  className="max-w-60"
                />
                <Button variant="outline" className="rounded-full" onClick={applyCoupon}>
                  <Tag className="size-4" /> Apply
                </Button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {offers.map((o) => (
                  <button
                    key={o.code}
                    onClick={() => setCoupon(o.code)}
                    className="rounded-full border border-dashed border-primary px-3 py-1 text-xs font-semibold text-primary"
                  >
                    {o.code}
                  </button>
                ))}
              </div>

              <h2 className="mt-10 text-xl font-semibold">Payment method</h2>
              <div className="mt-4 space-y-3">
                <button
                  onClick={() => setPaymentMethod("cash")}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left ${paymentMethod === "cash" ? "border-primary bg-secondary" : "border-border"}`}
                >
                  <Banknote className="size-5 text-primary" />{" "}
                  <span className="font-medium">Pay after the service</span>
                </button>
                {gateways.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setPaymentMethod(g.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left ${paymentMethod === g.id ? "border-primary bg-secondary" : "border-border"}`}
                  >
                    <Tag className="size-5 text-primary" />{" "}
                    <span className="font-medium">{g.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex gap-3">
            {step > 0 && (
              <Button
                variant="outline"
                size="lg"
                className="rounded-full"
                onClick={() => setStep(step - 1)}
              >
                Back
              </Button>
            )}
            {step < 3 ? (
              <Button
                size="lg"
                className="h-13 flex-1 rounded-full text-base"
                onClick={() => setStep(step + 1)}
              >
                Continue
              </Button>
            ) : (
              <Button
                size="lg"
                className="h-13 flex-1 rounded-full text-base"
                disabled={placing}
                onClick={confirm}
              >
                {placing ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  `Pay ${inr(total)} & confirm`
                )}
              </Button>
            )}
          </div>
        </motion.div>

        <aside className="rounded-3xl border border-border bg-card p-6 shadow-lift lg:sticky lg:top-28">
          <h2 className="text-lg font-semibold">Booking summary</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {cart.map((line) => (
              <li key={line.product_id} className="flex justify-between gap-3">
                <span className="text-muted-foreground">
                  {line.product_name} × {line.quantity}
                </span>
                <span>{inr(Number(line.product_price) * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Visit & setup</dt>
              <dd>{inr(fee)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-primary">
                <dt>Coupon discount</dt>
                <dd>−{inr(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd>{inr(total)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-muted-foreground">
            {date}
            {slot ? ` · ${slot}` : ""}
          </p>
        </aside>
      </div>
    </Section>
  );
}
