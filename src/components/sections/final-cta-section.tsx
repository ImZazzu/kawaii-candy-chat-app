import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GradientText } from "@/components/gradient-text";

export function FinalCtaSection() {
  return (
    <section className="relative px-4 py-24">
      <div className="container mx-auto max-w-4xl">
        <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-950/40 to-fuchsia-950/30 p-10 text-center glow-violet">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Start Your First <GradientText as="span">Conversation</GradientText>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Join the community and bring your favorite characters to life. Registration takes less
            than a minute.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              size="lg"
              asChild
              className="min-w-[180px] bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-500 hover:to-fuchsia-500"
            >
              <Link href="/register">Create Free Account</Link>
            </Button>
            <Button variant="outline" size="lg" asChild className="min-w-[180px]">
              <Link href="/login">Already a Member? Sign In</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
