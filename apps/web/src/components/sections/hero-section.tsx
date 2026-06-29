import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GradientText } from "@/components/gradient-text";
import { Check } from "lucide-react";
import { DISCOVER_HOME } from "@kawaii/core/navigation/paths";

const trustBullets = [
  "Free tier to get started",
  "No credit card required",
  "Publish publicly or keep private",
];

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 py-24 text-center"
    >
      <div className="absolute inset-0 bg-hero-radial" />

      <div className="relative z-10 max-w-4xl">
        <p className="mb-4 text-sm font-medium uppercase tracking-widest text-violet-400">
          AI character roleplay platform
        </p>

        <h1
          id="hero-heading"
          className="text-5xl font-extrabold tracking-tight sm:text-7xl"
        >
          Create Any AI Character.{" "}
          <GradientText as="span" className="block sm:inline">
            Chat Instantly.
          </GradientText>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Build immersive AI personalities, explore characters from the community, and jump into
          real-time roleplay conversations. Free to start — grow into a creator when you are ready.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button
            size="lg"
            asChild
            className="min-w-[180px] bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-500 hover:to-fuchsia-500"
          >
            <Link href="/register">Sign Up Free</Link>
          </Button>
          <Button variant="outline" size="lg" asChild className="min-w-[180px]">
            <Link href={DISCOVER_HOME}>Explore Characters</Link>
          </Button>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-violet-400 hover:text-violet-300">
            Sign in
          </Link>
        </p>

        <ul className="mx-auto mt-8 flex max-w-xl flex-col gap-2 text-left sm:items-center">
          {trustBullets.map((bullet) => (
            <li key={bullet} className="flex items-center gap-2 text-sm text-muted-foreground">
              <Check className="h-4 w-4 shrink-0 text-violet-400" aria-hidden />
              {bullet}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
