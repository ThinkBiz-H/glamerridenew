import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ChevronRight, SlidersHorizontal } from "lucide-react";

import { Section, ServiceCard, EmptyState } from "@/components/site/primitives";

import { Button } from "@/components/ui/button";
import { useHomeData, useServicesByCategory } from "@/hooks/use-catalog";

export const Route = createFileRoute("/services/$category")({
  component: CategoryPage,
});

const sorts = [
  { id: "popular", label: "Most popular" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
] as const;

function CategoryPage() {
  const { category: categoryId } = Route.useParams();

  // Home categories
  const { categories } = useHomeData();

  // Packages from API
  const { services, isLoading } = useServicesByCategory(categoryId);

  const [sort, setSort] = useState<(typeof sorts)[number]["id"]>("popular");

  const categoryName = categories.find((c) => c.id === categoryId)?.name ?? "Services";

  const list = useMemo(() => {
    const items = [...services];

    if (sort === "price-asc") {
      items.sort((a, b) => a.price - b.price);
    }

    if (sort === "price-desc") {
      items.sort((a, b) => b.price - a.price);
    }

    return items;
  }, [services, sort]);

  return (
    <div>
      <div className="bg-hero">
        <Section className="py-10 sm:py-14">
          <nav className="flex items-center gap-1 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground">
              Home
            </Link>

            <ChevronRight className="size-3.5" />

            <Link to="/services" className="hover:text-foreground">
              Services
            </Link>

            <ChevronRight className="size-3.5" />

            <span className="text-foreground">{categoryName}</span>
          </nav>

          <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">{categoryName}</h1>
        </Section>
      </div>

      <Section className="pt-8">
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <span className="mr-2 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <SlidersHorizontal className="size-4" />
            Sort
          </span>

          {sorts.map((s) => (
            <Button
              key={s.id}
              size="sm"
              variant={sort === s.id ? "default" : "outline"}
              className="rounded-full"
              onClick={() => setSort(s.id)}
            >
              {s.label}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-3xl border border-border bg-card"
              />
            ))}
          </div>
        ) : list.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((service, index) => (
              <ServiceCard key={service.id} service={service} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Nothing here yet"
            body="We're onboarding specialists for this category in your city."
          />
        )}

        <div className="mt-14 border-t border-border pt-8">
          <h2 className="text-lg font-semibold">Explore other categories</h2>

          <div className="mt-4 flex flex-wrap gap-2">
            {categories
              .filter((c) => c.id !== categoryId)
              .map((c) => (
                <Link
                  key={c.id}
                  to="/services/$category"
                  params={{ category: c.id }}
                  className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {c.name}
                </Link>
              ))}
          </div>
        </div>
      </Section>
    </div>
  );
}
