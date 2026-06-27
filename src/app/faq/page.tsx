import { getFAQ } from '@/lib/actions';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export const metadata = { title: 'FAQ' };

export default async function FAQPage() {
  const faqs = await getFAQ();

  // Group by category
  const grouped = faqs.reduce((acc: any, faq: any) => {
    const cat = faq.category?.name || 'General';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(faq);
    return acc;
  }, {});

  return (
    <div className="min-h-screen">
      <section className="py-20 md:py-28 text-center container-padding">
        <p className="text-xs uppercase tracking-[0.3em] text-gold-600 mb-4">Help Center</p>
        <h1 className="font-display text-5xl md:text-7xl">FAQ</h1>
        <p className="mt-4 text-muted-foreground max-w-xl mx-auto">Answers to the most common questions.</p>
      </section>

      <section className="container mx-auto px-4 md:px-8 lg:px-16 max-w-3xl pb-20 space-y-12">
        {Object.keys(grouped).length > 0 ? Object.entries(grouped).map(([category, items]: any) => (
          <div key={category}>
            <h2 className="font-display text-2xl mb-4">{category}</h2>
            <Accordion type="single" collapsible className="border-t">
              {items.map((faq: any) => (
                <AccordionItem key={faq.id} value={faq.id}>
                  <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground whitespace-pre-line">{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        )) : (
          <p className="text-center text-muted-foreground">No FAQs available yet.</p>
        )}
      </section>
    </div>
  );
}