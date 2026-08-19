import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check, ChevronRight, Clock, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Section, Rating, Reveal, ServiceCard, EmptyState } from "@/components/site/primitives";
import { inr } from "@/data/catalog";
import { useServiceDetail, useServicesByCategory } from "@/hooks/use-catalog";
import { useApp } from "@/store/app-store";

export const Route = createFileRoute("/service/$serviceId")({
  component: ServiceDetail,
});

function ServiceDetail() {
  const { serviceId } = Route.useParams();
  const { service, isLoading } = useServiceDetail(serviceId);
  const { services: related } = useServicesByCategory(service?.categoryId);
  const { addToCart, user } = useApp();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Section className="py-16">
        <div className="h-96 animate-pulse rounded-3xl border border-border bg-card" />
      </Section>
    );
  }

  if (!service) {
    return (
      <Section className="py-16">
        <EmptyState
          title="Service not found"
          body="This service may no longer be available. Browse our full catalog instead."
          action={
            <Button asChild>
              <Link to="/services">Browse services</Link>
            </Button>
          }
        />
      </Section>
    );
  }

  const requireAuth = (action: () => void) => {
    if (!user) {
      toast.error("Please sign in to book a service");
      navigate({ to: "/login" });
      return;
    }
    action();
  };

  return (
    <div>
      <div className="bg-hero">
        <Section className="py-10 sm:py-14">
          <nav className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            <Link to="/services" className="hover:text-foreground">
              Services
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="text-foreground">{service.name}</span>
          </nav>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold text-balance sm:text-5xl">
            {service.name}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {service.rating !== undefined && <Rating value={service.rating} />}
            {service.duration !== undefined && (
              <span className="inline-flex items-center gap-1">
                <Clock className="size-4" /> {service.duration} minutes
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="size-4" /> 48-hour service warranty
            </span>
          </div>
        </Section>
      </div>

      <Section className="grid gap-10 pt-10 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="space-y-8">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
            {service.description && (
              <>
                <h2 className="text-xl font-semibold">About this ritual</h2>
                <p className="mt-3 text-muted-foreground">{service.description}</p>
              </>
            )}
            {service.includes && service.includes.length > 0 && (
              <>
                <h3 className="mt-8 text-base font-semibold">What's included</h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {service.includes.map((i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" /> {i}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <h3 className="mt-8 text-base font-semibold">Good to know</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>• Your expert arrives 5 minutes early to set up a clean, comfortable space.</li>
              <li>• All products are premium, sealed and single-use — included in the price.</li>
              <li>• Free rescheduling up to 2 hours before your slot.</li>
            </ul>
          </div>
        </div>

        <aside className="lg:sticky lg:top-28">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-lift">
            <div className="flex items-end gap-3">
              <p className="font-display text-3xl font-semibold">{inr(service.price)}</p>
              {service.strikePrice && (
                <p className="pb-1 text-sm text-muted-foreground line-through">
                  {inr(service.strikePrice)}
                </p>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Inclusive of products, setup and cleanup
            </p>

            <div className="mt-6 space-y-3">
              <Button
                size="lg"
                className="h-13 w-full rounded-full text-base"
                onClick={() =>
                  requireAuth(async () => {
                    await addToCart({
                      id: service.id,
                      name: service.name,
                      price: service.price,
                      image: service.image,
                    });
                    // Skip the cart review screen for a single-service booking —
                    // straight to checkout, per the fastest-booking-flow requirement.
                    navigate({ to: "/checkout" });
                  })
                }
              >
                Book now
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-13 w-full rounded-full text-base"
                onClick={() =>
                  requireAuth(async () => {
                    await addToCart({
                      id: service.id,
                      name: service.name,
                      price: service.price,
                      image: service.image,
                    });
                    toast.success("Added to your booking bag");
                  })
                }
              >
                Add to bag
              </Button>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-border pt-5 text-sm text-muted-foreground">
              <p className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" /> Slots available today
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" /> Verified, trained expert
              </p>
              <p className="flex items-center gap-2">
                <Clock className="size-4 text-primary" /> Free reschedule up to 2h before
              </p>
            </div>
          </div>
        </aside>
      </Section>

      {related.filter((s) => s.id !== service.id).length > 0 && (
        <Section className="pt-0">
          <h2 className="mb-6 text-2xl font-semibold">You may also love</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related
              .filter((s) => s.id !== service.id)
              .slice(0, 3)
              .map((s, i) => (
                <Reveal key={s.id} delay={i * 0.05}>
                  <ServiceCard service={s} />
                </Reveal>
              ))}
          </div>
        </Section>
      )}
    </div>
  );
}
