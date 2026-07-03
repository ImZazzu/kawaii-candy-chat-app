import { GradientText } from "@/components/gradient-text";
import { PersonaForm } from "@/components/settings/personas/persona-form";

export default function NewPersonaPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          <GradientText as="span">New persona</GradientText>
        </h1>
        <p className="mt-2 text-muted-foreground">
          Describe the character you play as. You can change personas per chat later.
        </p>
      </div>

      <PersonaForm mode="create" />
    </div>
  );
}
