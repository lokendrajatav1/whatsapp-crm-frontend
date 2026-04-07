import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    q: "Is CRM Flow compatible with the WhatsApp Cloud API?",
    a: "Yes! CRM Flow is fully built on top of the official WhatsApp Cloud API, ensuring high delivery rates, zero downtime, and zero risk of phone number blocking."
  },
  {
    q: "Can I manage multiple WhatsApp numbers?",
    a: "Absolutely. Depending on your plan, you can connect and manage multiple WhatsApp business accounts from a single unified dashboard."
  },
  {
    q: "Is my customer data safe and isolated?",
    a: "We prioritize security. Each business account is isolated within its own virtual container and all sensitive data is encrypted at rest and in transit."
  },
  {
    q: "Does CRM Flow provide automated follow-ups?",
    a: "Yes! Our automation engine allows you to set up rules that trigger based on lead behavior, ensuring you never miss a follow-up opportunity."
  },
  {
    q: "Can I try CRM Flow before committing?",
    a: "We offer a 14-day free trial on our Starter and Professional plans, allowing you to experience the full power of our CRM without any initial commitment."
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 bg-background overflow-hidden relative">
       {/* Background gradient */}
       <div className='absolute -bottom-48 -left-48 w-full max-w-xl h-full bg-cyan-accent/5 blur-[120px] pointer-events-none -z-10 animate-pulse'></div>

      <div className="container mx-auto px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-primary font-black uppercase tracking-[0.2em] text-xs mb-4 block"
            >
              Have Questions?
            </motion.span>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl font-heading font-black text-foreground mb-6"
            >
              Frequently <span className="text-primary">Asked</span>
            </motion.h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`glass p-4 rounded-lg border transition-all ${
                  openIndex === i ? "border-primary/50 bg-card" : "border-border hover:border-primary/20 bg-background"
                }`}
              >
                <button
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  className="w-full flex items-center justify-between text-left p-4 focus:outline-none"
                >
                  <span className="font-heading font-bold text-xl text-foreground">
                    {faq.q}
                  </span>
                  <div className={`w-10 h-10 rounded-md bg-muted/50 flex items-center justify-center transition-transform ${openIndex === i ? "rotate-180" : ""}`}>
                     <ChevronDown className="w-5 h-5 text-primary" />
                  </div>
                </button>
                <AnimatePresence>
                  {openIndex === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 pt-0 text-muted-foreground text-md leading-loose">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
