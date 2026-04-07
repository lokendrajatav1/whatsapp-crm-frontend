import { Check, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const plans = [
  {
    title: "Starter",
    price: "$29",
    desc: "Perfect for solo entrepreneurs and small businesses starting with WhatsApp.",
    features: [
      "1 WhatsApp Connection",
      "500 Active Leads",
      "Basic Auto-Reply Rules",
      "Single Agent Access",
      "7 Days History"
    ],
    highlight: false
  },
  {
    title: "Professional",
    price: "$79",
    desc: "The most popular plan for growing teams who need automation and scaling.",
    features: [
      "5 WhatsApp Connections",
      "Unlimited Leads",
      "AI-Powered Qualified Leads",
      "Up to 10 Agents",
      "Advanced Sales Analytics",
      "priority Cloud API Support"
    ],
    highlight: true
  },
  {
    title: "Enterprise",
    price: "Custom",
    desc: "Dedicated infrastructure and support for large-scale operations.",
    features: [
      "Unlimited Connections",
      "Infinite Leads & History",
      "Custom AI Models",
      "Whitelabeling Options",
      "Dedicated account manager",
      "SLA Guarantee"
    ],
    highlight: false
  }
];

export default function Pricing() {
  return (
    <section id="pricing" className="py-24 bg-muted/20 relative overflow-hidden">
       {/* Background glow */}
       <div className='absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 blur-[150px] -z-10 animate-pulse'></div>

      <div className="container mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center mb-20">
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-primary font-black uppercase tracking-[0.2em] text-xs mb-4 block"
          >
            Flexible Pricing
          </motion.span>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-heading font-black text-foreground mb-6"
          >
            Pricing built to <br />
            <span className="text-gradient">Scale with your Sales</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground text-lg"
          >
            No hidden fees, no per-message costs. Choose the plan that fits your business stage.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {plans.map((p, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`flex flex-col relative glass p-10 rounded-lg border transition-all ${
                p.highlight 
                  ? "border-primary/50 scale-105 z-10 bg-card" 
                  : "border-border hover:border-primary/20 bg-background"
              }`}
            >
              {p.highlight && (
                 <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-6 py-2 bg-primary text-white rounded-md text-xs font-black uppercase tracking-widest">
                    Most Popular
                 </div>
              )}
              
              <div className="mb-10 text-center md:text-left">
                <h3 className="text-xl font-heading font-black text-foreground mb-4 uppercase tracking-widest">{p.title}</h3>
                <div className="flex items-baseline mb-4 justify-center md:justify-start">
                   <span className="text-5xl font-heading font-black text-foreground mr-1">{p.price}</span>
                   {p.price !== "Custom" && <span className="text-muted-foreground font-black text-lg">/mo</span>}
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">{p.desc}</p>
              </div>

              <div className="space-y-4 mb-10 flex-grow">
                {p.features.map((f, j) => (
                  <div key={j} className="flex items-center space-x-3 text-sm font-medium text-foreground">
                    <div className="w-5 h-5 bg-primary/10 rounded-full flex items-center justify-center">
                       <Check className="w-3 h-3 text-primary" />
                    </div>
                    <span>{f}</span>
                  </div>
                ))}
              </div>

              <button 
                className={`w-full py-5 rounded-lg flex items-center justify-center font-black uppercase tracking-widest text-xs transition-all ${
                  p.highlight 
                    ? "bg-primary text-white hover:bg-primary/90 hover:-translate-y-1" 
                    : "bg-muted text-foreground hover:bg-muted/80 border border-border"
                }`}
              >
                Choose Plan
                <ArrowRight className="ml-2 w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
