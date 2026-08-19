import { Link } from "@tanstack/react-router";
import { Sparkles, Instagram, Facebook, Twitter, Mail, Phone } from "lucide-react";
import { useHomeData } from "@/hooks/use-catalog";

export function Footer() {
  const { categories } = useHomeData();
  return (
    <footer className="mt-10 border-t border-border bg-card">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-2xl bg-gradient-brand text-primary-foreground">
              <Sparkles className="size-4" />
            </span>
            <span className="font-display text-xl font-semibold">GlamRide</span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            Salon-grade beauty and wellness rituals, delivered to your home by vetted professionals.
            Transparent pricing, single-use products, zero commute.
          </p>
          <div className="mt-5 flex gap-2">
            {[Instagram, Facebook, Twitter].map((Icon, i) => (
              <span
                key={i}
                className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Icon className="size-4" />
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Popular services</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link
                  to="/services/$category"
                  params={{ category: c.id }}
                  className="hover:text-foreground"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Company</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link to="/about" className="hover:text-foreground">
                About us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-foreground">
                Contact
              </Link>
            </li>
            <li>
              <Link to="/faq" className="hover:text-foreground">
                FAQs
              </Link>
            </li>
            <li>
              <Link to="/support" className="hover:text-foreground">
                Support
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-foreground">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-foreground">
                Terms of service
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Talk to us</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <Phone className="size-4 text-primary" /> 1800 000 4526
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4 text-primary" /> care@glamride.app
            </li>
            <li className="text-xs">Support 7am – 11pm, all days</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border px-5 py-6 text-center text-xs text-muted-foreground sm:px-8">
        © {new Date().getFullYear()} GlamRide Beauty Technologies. Crafted with care in India.
      </div>
    </footer>
  );
}
