import { BookOpen, Heart, Sparkles, Swords } from "lucide-react";
import { GlowCard } from "@/components/glow-card";

const useCases = [
  {
    icon: Swords,
    title: "Fantasy roleplay",
    description:
      "Quest with wizards, knights, and original fantasy OCs in persistent, lore-rich scenes.",
  },
  {
    icon: Heart,
    title: "Romance & companions",
    description:
      "Build emotional connections with characters designed for comfort, chemistry, and story.",
  },
  {
    icon: BookOpen,
    title: "Collaborative storytelling",
    description:
      "Co-write adventures, mysteries, and slice-of-life scenes with an AI that remembers the tone.",
  },
  {
    icon: Sparkles,
    title: "Original character development",
    description:
      "Prototype personalities, test dialogue, and refine OCs before sharing them with the world.",
  },
];

export function UseCasesSection() {
  return (
    <section aria-labelledby="use-cases-heading" className="bg-muted/20 px-4 py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h2 id="use-cases-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Built for every kind of story
          </h2>
          <p className="mt-4 text-muted-foreground">
            Whether you are exploring, creating, or building an audience — there is a place for your
            characters here.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {useCases.map((useCase) => (
            <GlowCard key={useCase.title} className="p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-fuchsia-600/20 text-fuchsia-300">
                <useCase.icon className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="mb-2 text-lg font-semibold">{useCase.title}</h3>
              <p className="text-sm text-muted-foreground">{useCase.description}</p>
            </GlowCard>
          ))}
        </div>
      </div>
    </section>
  );
}
