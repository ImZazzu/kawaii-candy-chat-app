"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface FormFieldLabelProps {
  htmlFor?: string;
  label: string;
  hint?: string;
  guideHref?: string;
  counter?: React.ReactNode;
  className?: string;
}

export function FormFieldLabel({
  htmlFor,
  label,
  hint,
  guideHref,
  counter,
  className,
}: FormFieldLabelProps) {
  return (
    <div className={cn("flex items-center justify-between gap-2", className)}>
      <div className="flex min-w-0 items-center gap-1.5">
        <Label htmlFor={htmlFor}>{label}</Label>
        {hint ? (
          <Tooltip>
            <TooltipTrigger
              className="inline-flex shrink-0 text-muted-foreground hover:text-foreground"
              aria-label={`About ${label}`}
            >
              <Info className="h-3.5 w-3.5" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              <p>{hint}</p>
              {guideHref ? (
                <Link
                  href={guideHref}
                  className="mt-1.5 inline-block text-background/80 underline hover:text-background"
                >
                  Learn more
                </Link>
              ) : null}
            </TooltipContent>
          </Tooltip>
        ) : null}
      </div>
      {counter}
    </div>
  );
}
