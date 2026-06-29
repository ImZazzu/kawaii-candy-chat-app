import { CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { ComparePage } from "@kawaii/core/marketing/compare";

interface CompareVerdictAlertProps {
  page: ComparePage;
}

export function CompareVerdictAlert({ page }: CompareVerdictAlertProps) {
  return (
    <section aria-labelledby="verdict-heading" className="bg-muted/20 px-4 py-12">
      <div className="container mx-auto max-w-4xl">
        <Alert className="border-violet-500/30 bg-violet-500/5 px-5 py-4">
          <CheckCircle2 className="text-violet-400" />
          <AlertTitle id="verdict-heading" className="text-base text-foreground">
            {page.verdict}
          </AlertTitle>
          <AlertDescription className="text-muted-foreground">{page.verdictDetail}</AlertDescription>
        </Alert>
      </div>
    </section>
  );
}
