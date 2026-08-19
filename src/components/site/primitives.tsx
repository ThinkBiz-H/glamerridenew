import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Clock, Star, Plus, Check } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { inr, type UiService } from "@/data/catalog";
import { useApp } from "@/store/app-store";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function Section({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn("mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-20", className)}
    >
      {children}
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  align?: "left" | "center";
}) {
  return (
    <div
      className={cn(
        "mb-8 flex flex-col gap-4 sm:mb-12",
        align === "center"
          ? "items-center text-center"
          : "sm:flex-row sm:items-end sm:justify-between",
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold tracking-[0.18em] text-secondary-foreground uppercase">
            {eyebrow}
          </span>
        )}
        <h2 className="text-3xl leading-tight font-semibold text-balance sm:text-4xl">{title}</h2>
        {subtitle && <p className="mt-3 text-base text-muted-foreground text-pretty">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Rating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-medium">
      <Star className="size-3.5 fill-gold text-gold" />
      {value.toFixed(1)}
      {count !== undefined && (
        <span className="text-muted-foreground">({count.toLocaleString("en-IN")})</span>
      )}
    </span>
  );
}

export function ServiceCard({ service, index = 0 }: { service: UiService; index?: number }) {
  const { addToCart, cart, user } = useApp();
  const inCart = cart.some((c) => String(c.product_id) === service.id);

  return (
    <Reveal delay={Math.min(index * 0.05, 0.3)}>
      <article className="hover-lift group flex h-full flex-col rounded-3xl border border-border bg-card p-5 shadow-soft">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">
              <Link
                to="/service/$serviceId"
                params={{ serviceId: service.id }}
                className="after:absolute after:inset-0"
              >
                {service.name}
              </Link>
            </h3>
          </div>
        </div>

        {(service.rating || service.duration) && (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            {service.rating !== undefined && <Rating value={service.rating} />}
            {service.duration !== undefined && (
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" /> {service.duration} min
              </span>
            )}
          </div>
        )}

        {service.includes && service.includes.length > 0 && (
          <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
            {service.includes.slice(0, 3).map((i) => (
              <li key={i} className="flex items-start gap-2">
                <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                {i}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-border pt-4">
          <div>
            <p className="text-xl font-semibold">{inr(service.price)}</p>
            {service.strikePrice && (
              <p className="text-xs text-muted-foreground line-through">
                {inr(service.strikePrice)}
              </p>
            )}
          </div>
          <Button
            size="lg"
            variant={inCart ? "secondary" : "default"}
            className="relative z-10 rounded-full"
            onClick={() => {
              if (!user) {
                toast.error("Please sign in to book a service");
                return;
              }
              addToCart({
                id: service.id,
                name: service.name,
                price: service.price,
                image: service.image,
                categoryId: service.categoryId,
              });
              toast.success(`${service.name} added to your booking`);
            }}
          >
            {inCart ? <Check className="size-4" /> : <Plus className="size-4" />}
            {inCart ? "Added" : "Add"}
          </Button>
        </div>
      </article>
    </Reveal>
  );
}

export function SubcategoryTile({ item, index = 0 }: { item: UiService; index?: number }) {
  return (
    <Reveal delay={Math.min(index * 0.05, 0.3)}>
      <Link
        to="/services/$category"
        params={{ category: item.categoryId }}
        className="hover-lift group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft"
      >
        {item.image && (
          <img
          src={`${import.meta.env.VITE_API_BASE_URL}/${item.image}`}
            alt={item.name}
            loading="lazy"
            className="h-36 w-full object-cover"
          />
        )}
        <div className="flex flex-1 flex-col justify-between gap-3 p-5">
          <h3 className="text-lg font-semibold">{item.name}</h3>
          {item.itemCount !== undefined && (
            <p className="text-sm text-muted-foreground">{item.itemCount} services</p>
          )}
        </div>
      </Link>
    </Reveal>
  );
}

export function EmptyState({
  title,
  body,
  action,
  icon: Icon,
}: {
  title: string;
  body: string;
  action?: ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
      {Icon && (
        <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-secondary">
          <Icon className="size-6 text-primary" />
        </span>
      )}
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
