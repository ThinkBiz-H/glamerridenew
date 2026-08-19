import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Clock,
  BadgeCheck,
  Star,
  Wallet,
  HeartHandshake,
  CalendarDays,
  MapPin,
  Smartphone,
  Apple,
  Crown,
  Percent,
  Quote,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Section,
  SectionHeading,
  Reveal,
  SubcategoryTile,
  Rating,
} from "@/components/site/primitives";
import { experts, reviews, offers, faqs, inr } from "@/data/catalog";
import { useHomeData } from "@/hooks/use-catalog";
import heroImg from "@/assets/hero-glam.jpg";
import membershipImg from "@/assets/membership.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GlamRide — Luxury Salon & Spa Services At Home" },
      {
        name: "description",
        content:
          "Book premium facials, hair, makeup, spa and grooming rituals at home. Vetted experts, single-use products, slots from 60 minutes.",
      },
      { property: "og:title", content: "GlamRide — Luxury Salon & Spa Services At Home" },
      {
        property: "og:description",
        content: "Salon-grade beauty rituals delivered to your door by vetted professionals.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div>
      <Hero />
      <CategoryStrip />
      <PopularServices />
      <TrendingPackages />
      <HowItWorks />
      <WhyUs />
      <Experts />
      <Reviews />
      <Offers />
      <Membership />
      <DownloadApp />
      <Faqs />
      <FinalCta />
    </div>
  );
}

function Hero() {
  return (
    <div className="relative overflow-hidden bg-hero">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 pt-12 pb-16 sm:px-8 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-1.5 text-xs font-semibold tracking-wide">
            <Sparkles className="size-3.5 text-primary" /> Now serving 14 cities · Slots in 60 min
          </span>
          <h1 className="mt-6 text-4xl leading-[1.05] font-semibold text-balance sm:text-6xl">
            The salon you love,
            <br />
            <span className="bg-gradient-brand bg-clip-text text-transparent">
              at your doorstep.
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground text-pretty">
            Facials, hair, spa, bridal and grooming rituals performed at home by GlamRide-certified
            experts — with premium single-use products and pricing that never changes at your door.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-14 rounded-full px-8 text-base">
              <Link to="/services">
                Book a service <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-14 rounded-full px-8 text-base"
            >
              <Link to="/packages">Explore packages</Link>
            </Button>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
            {[
              { k: "4.9/5", v: "Avg. rating" },
              { k: "1.2M+", v: "Rituals delivered" },
              { k: "6,000+", v: "Vetted experts" },
            ].map((s) => (
              <div key={s.v} className="rounded-2xl border border-border bg-card/70 px-4 py-3">
                <dt className="font-display text-2xl font-semibold">{s.k}</dt>
                <dd className="text-xs text-muted-foreground">{s.v}</dd>
              </div>
            ))}
          </dl>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <img
            src={heroImg}
            alt="A woman receiving a premium facial treatment at home"
            width={1280}
            height={1600}
            className="aspect-[4/5] w-full rounded-[2rem] object-cover shadow-lift"
          />
          <div className="absolute -bottom-6 left-4 w-56 rounded-2xl surface-glass p-4 shadow-soft sm:left-8">
            <p className="text-xs text-muted-foreground">Next available slot</p>
            <p className="mt-1 flex items-center gap-2 text-sm font-semibold">
              <Clock className="size-4 text-primary" /> Today, 6:30 PM
            </p>
            <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="size-3.5" /> Indiranagar, Bengaluru
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function CategoryStrip() {
  const { categories, isLoading } = useHomeData();
  return (
    <Section>
      <SectionHeading
        eyebrow="Categories"
        title="What are we pampering today?"
        subtitle="Curated categories, each staffed by specialists — not generalists."
        action={
          <Button asChild variant="ghost" className="rounded-full">
            <Link to="/services">
              View all <ChevronRight className="size-4" />
            </Link>
          </Button>
        }
      />
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-3xl border border-border bg-card" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <p className="text-sm text-muted-foreground">Categories will appear here once available.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c, i) => (
            <Reveal key={c.id} delay={i * 0.03}>
              <Link
                to="/services/$category"
                params={{ category: c.id }}
                className="hover-lift flex h-full flex-col justify-between gap-6 rounded-3xl border border-border bg-card p-5 shadow-soft"
              >
                <span
                  className="grid size-11 place-items-center rounded-2xl"
                  style={{ backgroundColor: c.accent }}
                >
                  <Sparkles className="size-5 text-plum" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{c.name}</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </Section>
  );
}

function PopularServices() {
  const { sections, isLoading } = useHomeData();
  const popular = sections[0]?.items.slice(0, 6) ?? [];
  if (!isLoading && popular.length === 0) return null;
  return (
    <Section className="pt-0">
      <SectionHeading
        eyebrow="Most loved"
        title="Popular beauty services"
        subtitle="The rituals our members rebook month after month."
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-3xl border border-border bg-card"
              />
            ))
          : popular.map((s, i) => <SubcategoryTile key={s.id} item={s} index={i} />)}
      </div>
    </Section>
  );
}

function TrendingPackages() {
  const { sections, isLoading } = useHomeData();
  const trending = sections[1]?.items.slice(0, 3) ?? [];
  if (!isLoading && trending.length === 0) return null;
  return (
    <div className="bg-secondary/50">
      <Section>
        <SectionHeading
          eyebrow="Better together"
          title="Trending packages"
          subtitle="Bundled rituals that save you money versus booking separately."
        />
        <div className="grid gap-5 lg:grid-cols-3">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-3xl border border-border bg-card"
                />
              ))
            : trending.map((s, i) => <SubcategoryTile key={s.id} item={s} index={i} />)}
        </div>
      </Section>
    </div>
  );
}

const steps = [
  {
    icon: Sparkles,
    title: "Choose your ritual",
    body: "Browse by category or search. Transparent pricing, duration and inclusions on every card.",
  },
  {
    icon: BadgeCheck,
    title: "Pick your expert",
    body: "See ratings, specialisations and experience — or let us match the best available specialist.",
  },
  {
    icon: CalendarDays,
    title: "Lock a slot",
    body: "Same-day or up to 30 days ahead. Free rescheduling up to 2 hours before.",
  },
  {
    icon: HeartHandshake,
    title: "Relax at home",
    body: "Your expert arrives with a full sanitised kit, sets up, and leaves your space spotless.",
  },
];

function HowItWorks() {
  return (
    <Section>
      <SectionHeading
        align="center"
        eyebrow="How it works"
        title="Four taps to a spa day"
        subtitle="No calls, no haggling, no waiting rooms."
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.07}>
            <div className="relative h-full rounded-3xl border border-border bg-card p-6 shadow-soft">
              <span className="font-display absolute top-5 right-6 text-4xl text-secondary">
                0{i + 1}
              </span>
              <span className="grid size-11 place-items-center rounded-2xl bg-gradient-brand text-primary-foreground">
                <s.icon className="size-5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

const whys = [
  {
    icon: ShieldCheck,
    title: "Background-verified experts",
    body: "Police verification, skill audit and hygiene certification before the first booking.",
  },
  {
    icon: Sparkles,
    title: "Single-use premium products",
    body: "Salon-grade brands, sealed and opened in front of you. Always included in the price.",
  },
  {
    icon: Wallet,
    title: "Pricing that never moves",
    body: "The price you see is the price you pay. No add-ons, no tipping pressure.",
  },
  {
    icon: Clock,
    title: "On-time, or 20% back",
    body: "Live tracking from dispatch to doorstep with an on-time promise.",
  },
  {
    icon: HeartHandshake,
    title: "Female experts on request",
    body: "Choose the professional you're most comfortable with, every single time.",
  },
  {
    icon: BadgeCheck,
    title: "48-hour service warranty",
    body: "Not happy with your ritual? We redo it or refund it, no debate.",
  },
];

function WhyUs() {
  return (
    <div className="bg-secondary/50">
      <Section>
        <SectionHeading
          eyebrow="Why GlamRide"
          title="Premium is a standard, not an upsell"
          subtitle="Every booking includes the things other platforms charge extra for."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {whys.map((w, i) => (
            <Reveal key={w.title} delay={i * 0.05}>
              <div className="h-full rounded-3xl border border-border bg-card p-6 shadow-soft">
                <w.icon className="size-6 text-primary" />
                <h3 className="mt-4 text-lg font-semibold">{w.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{w.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Experts() {
  return (
    <Section>
      <SectionHeading
        eyebrow="Beauty experts"
        title="Meet a few of our specialists"
        subtitle="Average 7 years of salon experience and a 4.8+ lifetime rating."
        action={
          <Button asChild variant="ghost" className="rounded-full">
            <Link to="/experts">
              All experts <ChevronRight className="size-4" />
            </Link>
          </Button>
        }
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {experts.slice(0, 6).map((e, i) => (
          <Reveal key={e.id} delay={i * 0.05}>
            <div className="hover-lift flex h-full items-center gap-4 rounded-3xl border border-border bg-card p-5 shadow-soft">
              <span className="font-display grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-brand text-lg font-semibold text-primary-foreground">
                {e.initials}
              </span>
              <div className="min-w-0">
                <h3 className="truncate font-semibold">{e.name}</h3>
                <p className="text-sm text-muted-foreground">{e.role}</p>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                  <Rating value={e.rating} />
                  <span>{e.jobs.toLocaleString("en-IN")} rituals</span>
                  <span>{e.years} yrs</span>
                </p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function Reviews() {
  return (
    <div className="bg-secondary/50">
      <Section>
        <SectionHeading
          eyebrow="Reviews"
          title="Loved by 1.2 million members"
          subtitle="Verified reviews from real, completed bookings."
        />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.slice(0, 6).map((r, i) => (
            <Reveal key={r.id} delay={i * 0.05}>
              <figure className="flex h-full flex-col rounded-3xl border border-border bg-card p-6 shadow-soft">
                <Quote className="size-6 text-primary/40" />
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-pretty">
                  {r.text}
                </blockquote>
                <figcaption className="mt-5 flex items-center justify-between border-t border-border pt-4 text-sm">
                  <span>
                    <span className="font-semibold">{r.name}</span>
                    <span className="block text-xs text-muted-foreground">{r.city}</span>
                  </span>
                  <span className="flex gap-0.5">
                    {Array.from({ length: r.rating }).map((_, k) => (
                      <Star key={k} className="size-3.5 fill-gold text-gold" />
                    ))}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Offers() {
  return (
    <Section>
      <SectionHeading
        eyebrow="Offers"
        title="Live offers & discounts"
        subtitle="Apply any coupon at checkout in one tap."
      />
      <div className="grid gap-5 lg:grid-cols-3">
        {offers.map((o, i) => (
          <Reveal key={o.code} delay={i * 0.06}>
            <div className="hover-lift relative h-full overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-soft">
              <span className="absolute -top-10 -right-10 size-28 rounded-full bg-gradient-brand opacity-15" />
              <Percent className="size-6 text-primary" />
              <h3 className="mt-4 text-lg font-semibold">{o.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{o.detail}</p>
              <p className="mt-5 inline-block rounded-full border border-dashed border-primary px-4 py-1.5 font-mono text-sm font-semibold text-primary">
                {o.code}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function Membership() {
  return (
    <Section>
      <div className="grid overflow-hidden rounded-[2rem] border border-border bg-card shadow-lift lg:grid-cols-2">
        <div className="p-8 sm:p-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold text-gold-foreground">
            <Crown className="size-3.5" /> GlamRide Club
          </span>
          <h2 className="mt-5 text-3xl font-semibold sm:text-4xl">
            Membership that pays for itself in two bookings
          </h2>
          <ul className="mt-6 space-y-3 text-sm">
            {[
              "15% off every single booking, all year",
              "Priority access to weekend and festive slots",
              "One complimentary cleanup every month",
              "Dedicated concierge on WhatsApp",
              "Free rescheduling, any time",
            ].map((b) => (
              <li key={b} className="flex items-start gap-3">
                <BadgeCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                {b}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <p className="font-display text-3xl font-semibold">
              {inr(1499)}
              <span className="text-sm font-normal text-muted-foreground"> / year</span>
            </p>
            <Button asChild size="lg" className="h-13 rounded-full px-7">
              <Link to="/register">Join the Club</Link>
            </Button>
          </div>
        </div>
        <img
          src={membershipImg}
          alt="Premium beauty tools arranged on blush silk"
          loading="lazy"
          width={1408}
          height={1008}
          className="h-full min-h-64 w-full object-cover"
        />
      </div>
    </Section>
  );
}

function DownloadApp() {
  return (
    <div className="bg-secondary/50">
      <Section className="flex flex-col items-center gap-8 text-center">
        <Smartphone className="size-8 text-primary" />
        <div>
          <h2 className="text-3xl font-semibold sm:text-4xl">Carry your salon in your pocket</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Track your expert live, rebook a favourite ritual in one tap and unlock app-only slot
            alerts.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button size="lg" variant="outline" className="h-14 rounded-full px-7">
            <Apple className="size-5" /> App Store
          </Button>
          <Button size="lg" variant="outline" className="h-14 rounded-full px-7">
            <Smartphone className="size-5" /> Google Play
          </Button>
        </div>
      </Section>
    </div>
  );
}

function Faqs() {
  return (
    <Section>
      <SectionHeading align="center" eyebrow="FAQs" title="Everything you might be wondering" />
      <div className="mx-auto max-w-3xl">
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((f, i) => (
            <AccordionItem
              key={f.q}
              value={`i${i}`}
              className="rounded-2xl border border-border bg-card px-5 mb-3 shadow-soft"
            >
              <AccordionTrigger className="text-left text-base font-medium">{f.q}</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </Section>
  );
}

function FinalCta() {
  return (
    <Section>
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-brand px-8 py-16 text-center text-primary-foreground shadow-lift sm:px-16">
        <h2 className="mx-auto max-w-2xl text-3xl font-semibold text-balance sm:text-5xl">
          Your next glow-up is 60 minutes away
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-primary-foreground/85">
          Join 1.2 million members who stopped commuting to the salon.
        </p>
        <Button
          asChild
          size="lg"
          variant="secondary"
          className="mt-8 h-14 rounded-full px-9 text-base"
        >
          <Link to="/services">
            Start booking <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </Section>
  );
}
