import Link from "next/link";
import { BRAND_NAME } from "@kawaii/core/config/brand";
import { SiteLogo } from "@/components/brand/site-logo";

import { DISCOVER_HOME } from "@kawaii/core/navigation/paths";

const footerLinks = [
  { href: DISCOVER_HOME, label: "Discover" },
  { href: "/register", label: "Sign Up" },
  { href: "/login", label: "Sign In" },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-border/50 bg-background px-4 py-12">
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <SiteLogo size="lg" />
            <p className="mt-2 text-sm text-muted-foreground">
              Create AI characters, chat in real time, and grow your audience on {BRAND_NAME}.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-muted-foreground hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <p className="mt-10 text-center text-xs text-muted-foreground md:text-left">
          © {new Date().getFullYear()} {BRAND_NAME}. Built for character roleplay.
        </p>
      </div>
    </footer>
  );
}
