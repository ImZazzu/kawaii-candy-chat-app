import type { GuideSection } from "@kawaii/core/marketing/guides";

interface GuideSectionBlockProps {
  section: GuideSection;
}

export function GuideSectionBlock({ section }: GuideSectionBlockProps) {
  return (
    <section id={section.id} className="scroll-mt-24">
      <h2 className="text-xl font-semibold tracking-tight text-foreground">{section.title}</h2>
      <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted-foreground">
        {section.paragraphs?.map((paragraph) => (
          <p key={paragraph.slice(0, 48)} className="whitespace-pre-wrap">
            {paragraph}
          </p>
        ))}
        {section.bullets && section.bullets.length > 0 ? (
          <ul className="list-disc space-y-2 pl-5">
            {section.bullets.map((bullet) => (
              <li key={bullet.slice(0, 48)}>{bullet}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
