import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck } from "lucide-react";
import { Section, SectionHeading, Reveal, Rating } from "@/components/site/primitives";
import { experts } from "@/data/catalog";

export const Route = createFileRoute("/experts")({
  head: () => ({
    meta: [
      { title: "Our Beauty Experts & Therapists | GlamRide" },
      {
        name: "description",
        content:
          "Meet GlamRide's background-verified beauty experts — hair artists, skin therapists, bridal artists and certified massage therapists.",
      },
      { property: "og:title", content: "Our Beauty Experts & Therapists | GlamRide" },
      {
        property: "og:description",
        content: "Background-verified specialists with an average 4.8+ lifetime rating.",
      },
    ],
  }),
  component: ExpertsPage,
});

function ExpertsPage() {
  return (
    <div>
      <div className="bg-hero">
        <Section className="py-12 sm:py-16">
          <h1 className="text-4xl font-semibold sm:text-5xl">The people behind the glow</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Every expert clears a police verification, an in-person skill audit and a hygiene
            certification before their first booking.
          </p>
        </Section>
      </div>
      <Section>
        <SectionHeading
          eyebrow="Specialists"
          title="Browse our experts"
          subtitle="You can request a specific expert at checkout, subject to availability."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {experts.map((e, i) => (
            <Reveal key={e.id} delay={i * 0.05}>
              <div className="hover-lift h-full rounded-3xl border border-border bg-card p-6 shadow-soft">
                <div className="flex items-center gap-4">
                  <span className="font-display grid size-14 place-items-center rounded-2xl bg-gradient-brand text-lg font-semibold text-primary-foreground">
                    {e.initials}
                  </span>
                  <div>
                    <h2 className="font-semibold">{e.name}</h2>
                    <p className="text-sm text-muted-foreground">{e.role}</p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <Rating value={e.rating} />
                  <span>{e.jobs.toLocaleString("en-IN")} rituals</span>
                  <span>{e.years} yrs experience</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {e.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <p className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                  <BadgeCheck className="size-4 text-primary" /> Background verified & hygiene
                  certified
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
    </div>
  );
}
