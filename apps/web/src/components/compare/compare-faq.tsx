"use client";

import type { FaqItem } from "@kawaii/core/marketing/faq";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface CompareFaqProps {
  items: FaqItem[];
  competitorName: string;
}

export function CompareFaq({ items, competitorName }: CompareFaqProps) {
  return (
    <section aria-labelledby="compare-faq-heading" className="bg-muted/20 px-4 py-24">
      <div className="container mx-auto max-w-3xl">
        <div className="mb-12 text-center">
          <h2 id="compare-faq-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Frequently asked questions
          </h2>
          <p className="mt-4 text-muted-foreground">
            Common questions about Kawaii Candy vs {competitorName}.
          </p>
        </div>

        <Accordion className="rounded-xl border border-border/50 bg-card/50 px-4">
          {items.map((item, index) => (
            <AccordionItem key={item.question} value={`faq-${index}`}>
              <AccordionTrigger className="py-4 hover:no-underline">{item.question}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
