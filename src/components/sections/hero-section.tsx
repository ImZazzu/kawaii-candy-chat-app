import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GradientText } from "@/components/gradient-text";

export function HeroSection() {
  return (
    <section className="relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 py-24 text-center">
      <div className="absolute inset-0 bg-hero-radial" />

      <div className="relative z-10 max-w-4xl">
        <p className="mb-4 text-sm font-medium uppercase tracking-widest text-violet-400">
          Your imagination, alive
        </p>

        <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl">
          Chat with any{" "}
          <GradientText as="span" className="block sm:inline">
            character
          </GradientText>{" "}
          you can imagine
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Create your own AI personalities, explore characters made by the community, and dive into
          conversations that feel real.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button
            size="lg"
            asChild
            className="min-w-[180px] bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-500 hover:to-fuchsia-500"
          >
            <Link href="/bots/create">Create Your Character</Link>
          </Button>
          <Button variant="outline" size="lg" asChild className="min-w-[180px]">
            <Link href="/bots">Explore Bots</Link>
          </Button>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">Free to start. No credit card required.</p>
      </div>
    </section>
  );
}
