"use client";

import type { FaqItem } from "@kawaii/core/marketing/faq";
import { homepageFaq } from "@kawaii/core/marketing/faq";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function FaqSection() {
  return (
    <section aria-labelledby="faq-heading" className="bg-muted/20 px-4 py-24">
      <div className="container mx-auto max-w-3xl">
        <div className="mb-12 text-center">
          <h2 id="faq-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Frequently asked questions
          </h2>
          <p className="mt-4 text-muted-foreground">
            Quick answers about creating characters, chatting, and the creator program.
          </p>
        </div>

        <Accordion className="rounded-xl border border-border/50 bg-card/50 px-4">
          {homepageFaq.map((item: FaqItem, index) => (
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
