import { Reveal } from "@/components/motion/reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { landingContent } from "@/content/id/landing";

const content = landingContent.faq;

export function FaqSection() {
  return (
    <section
      id="tanya-jawab"
      aria-labelledby="tanya-jawab-title"
      className="relative border-t border-border py-20 md:py-28"
    >
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <SectionHeading
          id="tanya-jawab-title"
          eyebrow={content.eyebrow}
          title={content.title}
          description={content.description}
          reveal
          className="lg:sticky lg:top-28 lg:self-start"
        />

        <Accordion type="single" collapsible className="w-full border-t border-border">
          {content.items.map((item, index) => (
            <Reveal key={item.question} variant="rise" delay={index * 0.06}>
              <AccordionItem value={`faq-${index}`}>
                <AccordionTrigger className="text-base md:text-lg">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-base leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            </Reveal>
          ))}
        </Accordion>
      </Container>
    </section>
  );
}
