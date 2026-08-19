import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/site/primitives";
import { inr } from "@/data/catalog";
import { useApp } from "@/store/app-store";

export const Route = createFileRoute("/dashboard/bookings")({
  head: () => ({
    meta: [
      { title: "My Bookings | GlamRide" },
      { name: "description", content: "Review and track every GlamRide appointment you've made." },
      { property: "og:title", content: "My Bookings | GlamRide" },
      { property: "og:description", content: "Track your at-home beauty appointments." },
    ],
  }),
  component: Bookings,
});

function Bookings() {
  const { bookings, bookingsLoading } = useApp();

  if (bookingsLoading) {
    return (
      <div className="flex items-center gap-2 py-10 text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Loading your bookings…
      </div>
    );
  }

  if (bookings.length === 0)
    return (
      <EmptyState
        title="No bookings yet"
        body="Once you book a ritual it'll show up here with live tracking."
        action={
          <Button asChild className="rounded-full">
            <Link to="/services">Browse services</Link>
          </Button>
        }
      />
    );

  return (
    <div>
      <h1 className="text-3xl font-semibold">My bookings</h1>
      <div className="mt-8 space-y-4">
        {bookings.map((b) => (
          <div key={b.id} className="rounded-3xl border border-border bg-card p-6 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-semibold">Booking #{b.id}</p>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                {b.booking_status ?? "Confirmed"}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {b.booking_date_time} · {inr(Number(b.final_amount || 0))}
            </p>
            <Button asChild variant="outline" size="sm" className="mt-4 rounded-full">
              <Link to="/booking/$bookingId" params={{ bookingId: String(b.id) }}>
                View details
              </Link>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
