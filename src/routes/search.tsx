import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Section, ServiceCard, EmptyState } from "@/components/site/primitives";
import { useServiceSearch } from "@/hooks/use-catalog";

export const Route = createFileRoute("/search")({
  head: () => ({
    meta: [
      { title: "Search Beauty Services | GlamRide" },
      {
        name: "description",
        content:
          "Search facials, hair, makeup, spa and grooming services available at home near you.",
      },
      { property: "og:title", content: "Search Beauty Services | GlamRide" },
      { property: "og:description", content: "Find the exact ritual you want in seconds." },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q), 350);
    return () => clearTimeout(t);
  }, [q]);

  const { results, isLoading, isFetching } = useServiceSearch(debounced);

  return (
    <Section>
      <h1 className="text-3xl font-semibold sm:text-4xl">Search services</h1>
      <div className="relative mt-6 max-w-xl">
        <SearchIcon className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Try 'facial', 'bridal', 'massage'"
          className="h-14 rounded-full pl-11 text-base"
        />
      </div>

      {!debounced.trim() ? (
        <p className="mt-10 text-sm text-muted-foreground">
          Start typing to search across every service.
        </p>
      ) : isLoading || isFetching ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-3xl border border-border bg-card" />
          ))}
        </div>
      ) : results.length > 0 ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((s, i) => (
            <ServiceCard key={s.id} service={s} index={i} />
          ))}
        </div>
      ) : (
        <div className="mt-10">
          <EmptyState
            icon={SearchIcon}
            title="No matches"
            body="Try a different keyword or browse by category."
          />
        </div>
      )}
    </Section>
  );
}
