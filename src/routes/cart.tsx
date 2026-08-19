import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, EmptyState } from "@/components/site/primitives";
import { inr } from "@/data/catalog";
import { useApp } from "@/store/app-store";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Booking Bag | GlamRide" },
      {
        name: "description",
        content:
          "Review the beauty services in your GlamRide booking bag before choosing a slot and confirming your appointment.",
      },
      { property: "og:title", content: "Your Booking Bag | GlamRide" },
      {
        property: "og:description",
        content: "Review your selected services and confirm your appointment.",
      },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { cart, cartLoading, cartTotal, setQty, removeFromCart, user } = useApp();
  const fee = cartTotal > 0 ? 49 : 0;

  const asLineInput = (line: (typeof cart)[number]) => ({
    id: line.product_id,
    name: line.product_name,
    price: Number(line.product_price),
    image: line.product_image,
  });

  if (!user) {
    return (
      <Section>
        <EmptyState
          icon={ShoppingBag}
          title="Sign in to view your bag"
          body="Your booking bag is tied to your account so it's there whenever you come back."
          action={
            <Button asChild size="lg" className="rounded-full">
              <Link to="/login">Sign in</Link>
            </Button>
          }
        />
      </Section>
    );
  }

  return (
    <Section>
      <h1 className="text-3xl font-semibold sm:text-4xl">Your booking bag</h1>
      <p className="mt-2 text-muted-foreground">
        Add as many rituals as you like — one expert visit, one slot.
      </p>

      {cartLoading ? (
        <div className="mt-10 space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-3xl border border-border bg-card" />
          ))}
        </div>
      ) : cart.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={ShoppingBag}
            title="Your bag is empty"
            body="Browse our categories and add the rituals you'd like at home."
            action={
              <Button asChild size="lg" className="rounded-full">
                <Link to="/services">Explore services</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
          <ul className="space-y-4">
            {cart.map((line) => (
              <li
                key={line.product_id}
                className="flex flex-wrap items-center gap-4 rounded-3xl border border-border bg-card p-5 shadow-soft"
              >
                <div className="min-w-48 flex-1">
                  <h2 className="font-semibold">{line.product_name}</h2>
                </div>
                <div className="flex items-center gap-2 rounded-full border border-border p-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-8 rounded-full"
                    onClick={() => setQty(asLineInput(line), line.quantity - 1)}
                    aria-label="Decrease"
                  >
                    <Minus className="size-4" />
                  </Button>
                  <span className="w-6 text-center text-sm font-semibold">{line.quantity}</span>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-8 rounded-full"
                    onClick={() => setQty(asLineInput(line), line.quantity + 1)}
                    aria-label="Increase"
                  >
                    <Plus className="size-4" />
                  </Button>
                </div>
                <p className="w-24 text-right font-semibold">
                  {inr(Number(line.product_price) * line.quantity)}
                </p>
                <Button
                  size="icon"
                  variant="ghost"
                  className="rounded-full text-muted-foreground"
                  onClick={() => removeFromCart(asLineInput(line))}
                  aria-label="Remove"
                >
                  <Trash2 className="size-4" />
                </Button>
              </li>
            ))}
          </ul>

          <aside className="rounded-3xl border border-border bg-card p-6 shadow-lift lg:sticky lg:top-28">
            <h2 className="text-lg font-semibold">Summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Services</dt>
                <dd>{inr(cartTotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Visit & setup fee</dt>
                <dd>{inr(fee)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
                <dt>Total</dt>
                <dd>{inr(cartTotal + fee)}</dd>
              </div>
            </dl>
            <Button asChild size="lg" className="mt-6 h-13 w-full rounded-full text-base">
              <Link to="/checkout">Choose slot & confirm</Link>
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Free rescheduling up to 2 hours before
            </p>
          </aside>
        </div>
      )}
    </Section>
  );
}
