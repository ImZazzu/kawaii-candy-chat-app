import type { LegalDocument } from "@kawaii/core/marketing/legal";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LegalSectionBlock } from "@/components/legal/legal-section";
import { LegalToc } from "@/components/legal/legal-toc";

interface LegalDocLayoutProps {
  document: LegalDocument;
}

export function LegalDocLayout({ document }: LegalDocLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <section className="border-b border-border/50 bg-muted/20 px-4 py-12">
        <div className="container mx-auto max-w-6xl">
          <Badge
            variant="secondary"
            className="mb-4 border-violet-500/30 bg-violet-500/10 text-violet-300"
          >
            Legal
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{document.title}</h1>
          <p className="mt-4 max-w-3xl text-muted-foreground">{document.description}</p>
          <p className="mt-4 text-sm text-muted-foreground">
            Last updated: <span className="text-foreground">{document.lastUpdated}</span>
          </p>
        </div>
      </section>

      <main className="px-4 py-12">
        <div className="container mx-auto max-w-6xl">
          <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
            <LegalToc sections={document.sections} />
            <div className="min-w-0 space-y-10">
              {document.sections.map((section, index) => (
                <div key={section.id}>
                  <LegalSectionBlock section={section} />
                  {index < document.sections.length - 1 ? (
                    <Separator className="mt-10 bg-border/50" />
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
