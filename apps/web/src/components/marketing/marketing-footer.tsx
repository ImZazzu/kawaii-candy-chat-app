import Link from "next/link";
import { BRAND_NAME } from "@kawaii/core/config/brand";
import { getFooterCompareLinks } from "@kawaii/core/marketing/compare";
import {
  DISCORD_INVITE_URL,
  PRIVACY_PATH,
  TERMS_PATH,
} from "@kawaii/core/marketing/legal";
import { SiteLogo } from "@/components/brand/site-logo";
import { DISCOVER_HOME, GUIDES_HOME } from "@kawaii/core/navigation/paths";

const productLinks = [
  { href: DISCOVER_HOME, label: "Discover" },
  { href: GUIDES_HOME, label: "Guides" },
  { href: "/register", label: "Sign Up" },
  { href: "/login", label: "Sign In" },
];

const legalLinks = [
  {
    href: DISCORD_INVITE_URL,
    label: "Discord",
    external: true as const,
    ariaLabel: "Join Kawaii Candy on Discord",
  },
  { href: TERMS_PATH, label: "Terms of Service", external: false as const },
  { href: PRIVACY_PATH, label: "Privacy Policy", external: false as const },
];

export function MarketingFooter() {
  const compareLinks = getFooterCompareLinks();

  return (
    <footer className="border-t border-border/50 bg-background px-4 py-12">
      <div className="container mx-auto max-w-6xl">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="max-w-sm md:col-span-1">
            <SiteLogo size="lg" />
            <p className="mt-2 text-sm text-muted-foreground">
              Create AI characters, chat in real time, and grow your audience on {BRAND_NAME}.
            </p>
          </div>

          <nav aria-label="Product" className="flex flex-col gap-3 text-sm">
            <p className="font-semibold text-foreground">Product</p>
            {productLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-muted-foreground hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <nav aria-label="Compare" className="flex flex-col gap-3 text-sm">
            <p className="font-semibold text-foreground">Compare</p>
            {compareLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-muted-foreground hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <nav aria-label="Legal and community" className="flex flex-col gap-3 text-sm">
            <p className="font-semibold text-foreground">Legal &amp; Community</p>
            {legalLinks.map((link) =>
              link.external ? (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.ariaLabel}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>
        </div>

        <p className="mt-10 text-center text-xs text-muted-foreground md:text-left">
          © {new Date().getFullYear()} {BRAND_NAME}. Built for character roleplay.
        </p>
      </div>
    </footer>
  );
}
