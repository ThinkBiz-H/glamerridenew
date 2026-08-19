import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, ChevronRight } from "lucide-react";
import { Section, SectionHeading, Reveal, SubcategoryTile } from "@/components/site/primitives";
import { useHomeData } from "@/hooks/use-catalog";

export const Route = createFileRoute("/services/")({
  head: () => ({
    meta: [
      { title: "All Beauty & Salon Services At Home | GlamRide" },
      {
        name: "description",
        content:
          "Browse at-home beauty service categories — hair, facial, makeup, massage, waxing, spa, bridal and more. Transparent pricing and vetted experts.",
      },
      { property: "og:title", content: "All Beauty & Salon Services At Home | GlamRide" },
      {
        property: "og:description",
        content: "Hair, facial, makeup, spa, bridal and grooming rituals booked in a few taps.",
      },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { categories, sections, isLoading } = useHomeData();

  return (
    <div>
      <div className="bg-hero">
        <Section className="py-12 sm:py-16">
          <h1 className="text-4xl font-semibold sm:text-5xl">Every ritual, one place</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            {categories.length} categories, each performed by a specialist with premium single-use
            products.
          </p>
        </Section>
      </div>

      <Section className="pb-6">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-3xl border border-border bg-card"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((c, i) => (
              <Reveal key={c.id} delay={i * 0.03}>
                <Link
                  to="/services/$category"
                  params={{ category: c.id }}
                  className="hover-lift flex h-full flex-col justify-between gap-5 rounded-3xl border border-border bg-card p-5 shadow-soft"
                >
                  <span
                    className="grid size-10 place-items-center rounded-2xl"
                    style={{ backgroundColor: c.accent }}
                  >
                    <Sparkles className="size-4 text-plum" />
                  </span>
                  <span className="block text-sm font-semibold">{c.name}</span>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </Section>

      {sections.map((section) => (
        <Section key={section.title} className="py-8">
          <SectionHeading title={section.title} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {section.items.slice(0, 6).map((item, i) => (
              <SubcategoryTile key={item.id} item={item} index={i} />
            ))}
          </div>
        </Section>
      ))}
    </div>
  );
}
