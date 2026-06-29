import { Check } from "lucide-react";
import { GradientText } from "@/components/gradient-text";
import {
  registerMobileHeadline,
  registerMobileSubhead,
  registerTrustBullets,
} from "@kawaii/core/marketing/register-copy";

export function RegisterMobileHero() {
  return (
    <div className="mb-8 text-center lg:hidden">
      <h1 className="text-3xl font-extrabold tracking-tight">
        <GradientText as="span">{registerMobileHeadline}</GradientText>
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">{registerMobileSubhead}</p>
      <ul className="mx-auto mt-5 flex max-w-sm flex-col gap-2 text-left">
        {registerTrustBullets.map((bullet) => (
          <li key={bullet} className="flex items-center gap-2 text-sm text-muted-foreground">
            <Check className="h-4 w-4 shrink-0 text-violet-400" aria-hidden />
            {bullet}
          </li>
        ))}
      </ul>
    </div>
  );
}
