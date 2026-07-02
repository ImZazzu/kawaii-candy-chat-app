import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { GradientText } from "@/components/gradient-text";
import {
  DISCOVER_HOME,
  DISCOVER_MINE,
  guideCharacterCreationPath,
} from "@kawaii/core/navigation/paths";

interface CharacterCreateShellProps {
  mode: "create" | "edit";
  characterName?: string;
  welcomeBanner?: React.ReactNode;
  preview: React.ReactNode;
  children: React.ReactNode;
}

export function CharacterCreateShell({
  mode,
  characterName,
  welcomeBanner,
  preview,
  children,
}: CharacterCreateShellProps) {
  const isEdit = mode === "edit";
  const title = isEdit ? `Edit ${characterName ?? "character"}` : "Create character";

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <nav
          className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
          aria-label="Breadcrumb"
        >
          <Link href={DISCOVER_HOME} className="hover:text-foreground">
            Discover
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href={DISCOVER_MINE} className="hover:text-foreground">
            My characters
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground">{isEdit ? "Edit" : "Create"}</span>
        </nav>

        {welcomeBanner}

        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              <GradientText as="span">{title}</GradientText>
            </h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              {isEdit
                ? "Update essentials below. Optional fields stay in collapsed sections until you expand them."
                : "Start with identity, personality, and opening messages. Expand optional sections only when you need them."}
            </p>
          </div>
          <Link
            href={guideCharacterCreationPath()}
            className="text-sm font-medium text-violet-300 hover:text-violet-200"
          >
            Character creation guide →
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
          {children}
          <aside>{preview}</aside>
        </div>
      </div>
    </main>
  );
}
