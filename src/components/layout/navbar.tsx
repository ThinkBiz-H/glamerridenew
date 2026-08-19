import { Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, ShoppingBag, Sparkles, User, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from "@/components/ui/sheet";
import { useApp } from "@/store/app-store";
import { useHomeData } from "@/hooks/use-catalog";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/services", label: "Services" },
  { to: "/packages", label: "Packages" },
  { to: "/experts", label: "Experts" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Navbar() {
  const { cartCount, user, addresses } = useApp();
  const { categories } = useHomeData();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const primaryAddress = addresses[0];

  return (
    <header className="sticky top-0 z-50 w-full surface-glass">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-5 sm:h-20 sm:px-8">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-2xl bg-gradient-brand text-primary-foreground">
            <Sparkles className="size-4" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">GlamRide</span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 lg:flex">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                pathname.startsWith(n.to) && "bg-secondary text-foreground",
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground xl:inline-flex">
            <MapPin className="size-3.5 text-primary" />
            {primaryAddress
              ? `${primaryAddress.city} · ${primaryAddress.pincode}`
              : "Add your address"}
          </span>
          <Button asChild variant="ghost" size="icon" className="rounded-full">
            <Link to="/search" aria-label="Search services">
              <Search className="size-5" />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="relative rounded-full">
            <Link to="/cart" aria-label="Your booking bag">
              <ShoppingBag className="size-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 grid size-5 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {cartCount}
                </span>
              )}
            </Link>
          </Button>
          <Button asChild className="hidden rounded-full sm:inline-flex" size="lg">
            <Link to={user ? "/dashboard" : "/login"}>
              <User className="size-4" />
              {user ? user.name.split(" ")[0] : "Sign in"}
            </Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm overflow-y-auto">
              <SheetHeader>
                <SheetTitle className="font-display text-xl">GlamRide</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 px-4 pb-8">
                {nav.map((n) => (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-3 text-base font-medium hover:bg-secondary"
                  >
                    {n.label}
                  </Link>
                ))}
                <Link
                  to={user ? "/dashboard" : "/login"}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-base font-medium hover:bg-secondary"
                >
                  {user ? "My dashboard" : "Sign in"}
                </Link>
                <p className="mt-6 mb-2 px-3 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                  Categories
                </p>
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    to="/services/$category"
                    params={{ category: c.id }}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
