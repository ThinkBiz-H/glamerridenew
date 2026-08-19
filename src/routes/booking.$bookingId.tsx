import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, MapPin, CalendarDays, Truck, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, EmptyState } from "@/components/site/primitives";
import { inr } from "@/data/catalog";
import { useApp } from "@/store/app-store";

export const Route = createFileRoute("/booking/$bookingId")({
  head: () => ({
    meta: [
      { title: "Booking Confirmed & Tracking | GlamRide" },
      {
        name: "description",
        content: "Your GlamRide appointment is confirmed. Track your booking status here.",
      },
      { property: "og:title", content: "Booking Confirmed | GlamRide" },
      { property: "og:description", content: "Track your at-home beauty appointment." },
    ],
  }),
  component: BookingPage,
});

const timeline = [
  {
    icon: CheckCircle2,
    title: "Booking confirmed",
    body: "We've reserved your slot and notified our team.",
  },
  {
    icon: Sparkles,
    title: "Expert assigned",
    body: "Your specialist is preparing a fresh, sealed kit.",
  },
  {
    icon: Truck,
    title: "On the way",
    body: "Live tracking activates 45 minutes before your slot.",
  },
  {
    icon: CalendarDays,
    title: "Service in progress",
    body: "Sit back — setup and cleanup are on us.",
  },
];

function BookingPage() {
  const { bookingId } = Route.useParams();
  const { bookings, bookingsLoading } = useApp();
  const booking = bookings.find((b) => String(b.id) === String(bookingId));

  if (bookingsLoading) {
    return (
      <Section>
        <div className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" /> Loading your booking…
        </div>
      </Section>
    );
  }

  if (!booking) {
    return (
      <Section>
        <EmptyState
          title="Booking not found"
          body="This appointment isn't on your account yet."
          action={
            <Button asChild className="rounded-full">
              <Link to="/dashboard/bookings">My bookings</Link>
            </Button>
          }
        />
      </Section>
    );
  }

  const status = Number((booking as { booking_status?: string }).booking_status ?? 0);
  const activeStep = Math.min(Math.max(status, 0), timeline.length - 1);
  const address = (booking as { user_address?: string }).user_address;
  const paymentStatus = (booking as { payment_status?: string }).payment_status;

  return (
    <Section>
      <div className="rounded-3xl bg-gradient-brand px-6 py-10 text-center text-primary-foreground shadow-lift sm:px-12">
        <CheckCircle2 className="mx-auto size-10" />
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">You're all set</h1>
        <p className="mt-2 text-primary-foreground/85">
          Appointment #{booking.id} · {booking.booking_date_time}
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
          <h2 className="text-xl font-semibold">Status</h2>
          <ol className="mt-6 space-y-6">
            {timeline.map((t, i) => (
              <li key={t.title} className="flex gap-4">
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-2xl ${i <= activeStep ? "bg-gradient-brand text-primary-foreground" : "bg-secondary text-muted-foreground"}`}
                >
                  <t.icon className="size-5" />
                </span>
                <div>
                  <p className="font-semibold">{t.title}</p>
                  <p className="text-sm text-muted-foreground">{t.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <aside className="rounded-3xl border border-border bg-card p-6 shadow-soft">
          <h2 className="text-lg font-semibold">Appointment details</h2>
          <div className="mt-4 space-y-2 text-sm text-muted-foreground">
            {address && (
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 text-primary" /> {address}
              </p>
            )}
            {paymentStatus && <p>Payment: {paymentStatus}</p>}
          </div>
          {booking.final_amount && (
            <p className="mt-4 flex justify-between border-t border-border pt-4 text-base font-semibold">
              <span>Total</span>
              <span>{inr(Number(booking.final_amount))}</span>
            </p>
          )}
          <Button asChild variant="outline" size="lg" className="mt-6 w-full rounded-full">
            <Link to="/dashboard/bookings">View all bookings</Link>
          </Button>
        </aside>
      </div>
    </Section>
  );
}
