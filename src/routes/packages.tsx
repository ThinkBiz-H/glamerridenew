import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeading, ServiceCard, EmptyState } from "@/components/site/primitives";
import { useHomeData, useServicesByCategory } from "@/hooks/use-catalog";

export const Route = createFileRoute("/packages")({
  head: () => ({
    meta: [
      { title: "Beauty Packages & Bundles At Home | GlamRide" },
      {
        name: "description",
        content:
          "Curated multi-service beauty packages — pre-bridal glow, monthly self-care and party-ready bundles.",
      },
      { property: "og:title", content: "Beauty Packages & Bundles At Home | GlamRide" },
      {
        property: "og:description",
        content: "Curated bundles that save you money versus booking services separately.",
      },
    ],
  }),
  component: PackagesPage,
});

function PackagesPage() {
  const { categories, isLoading: categoriesLoading } = useHomeData();
  const packagesCategory = categories.find((c) => /package/i.test(c.name));
  const { services, isLoading } = useServicesByCategory(packagesCategory?.id);

  return (
    <div>
      <div className="bg-hero">
        <Section className="py-12 sm:py-16">
          <h1 className="text-4xl font-semibold sm:text-5xl">Curated packages</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Multi-service rituals designed by our lead artists — everything you need, bundled at a
            better price.
          </p>
        </Section>
      </div>
      <Section>
        <SectionHeading
          eyebrow="Best value"
          title="Pick your bundle"
          subtitle="Sessions can be split across multiple visits at no extra cost."
        />
        {categoriesLoading || isLoading ? (
          <div className="grid gap-5 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-3xl border border-border bg-card"
              />
            ))}
          </div>
        ) : services.length ? (
          <div className="grid gap-5 lg:grid-cols-3">
            {services.map((s, i) => (
              <ServiceCard key={s.id} service={s} index={i} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No packages yet"
            body="Bundled packages will appear here once available in your city."
          />
        )}
      </Section>
    </div>
  );
}
