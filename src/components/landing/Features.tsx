import { Zap, Shield, MessageSquare, BarChart3, Bot, Users } from 'lucide-react';
import { motion } from 'framer-motion';

const featuresList = [
  {
    icon: Zap,
    title: "Instant Automation",
    desc: "Set up auto-reply rules that trigger based on keywords or incoming lead metadata to engage leads within 10 seconds.",
    color: "bg-amber-100 dark:bg-amber-900/20 text-amber-600"
  },
  {
    icon: Bot,
    title: "AI Lead Scoring",
    desc: "Automatically categorize leads as Hot, Warm, or Cold based on their initial inquiries and past interaction history.",
    color: "bg-blue-100 dark:bg-blue-900/20 text-blue-600"
  },
  {
    icon: Users,
    title: "Team Collaboration",
    desc: "Shared inboxes with internal notes, lead assignment, and role-based access for seamless handover between sales and account managers.",
    color: "bg-purple-100 dark:bg-purple-900/20 text-purple-600"
  },
  {
    icon: BarChart3,
    title: "Sales Analytics",
    desc: "Track conversion rates, team response times, and revenue trends through intuitive charts and real-time reports.",
    color: "bg-green-100 dark:bg-green-900/20 text-green-600"
  },
  {
    icon: Shield,
    title: "Secure Data Isolation",
    desc: "Built with multi-tenancy at its core. Your business data is isolated and encrypted, ensuring maximum privacy and security.",
    color: "bg-rose-100 dark:bg-rose-900/20 text-rose-600"
  },
  {
    icon: MessageSquare,
    title: "Full Conversation History",
    desc: "A unified view of every interaction, message, and remark associated with a lead, accessible instantly for every team member.",
    color: "bg-primary/20 text-primary"
  }
];

export default function Features() {
  return (
    <section id="features" className="py-24 bg-background">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center mb-20">
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-primary font-black uppercase tracking-[0.2em] text-xs mb-4 block"
          >
            Unmatched Capabilities
          </motion.span>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-heading font-black text-foreground mb-6"
          >
            Everything you need <br />
            to <span className="text-primary">Scale your WhatsApp Sales</span>
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuresList.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group glass p-10 rounded-lg border border-border hover:border-primary/30 transition-all hover:-translate-y-2"
            >
              <div className={`w-14 h-14 ${f.color} rounded-md flex items-center justify-center mb-8 group-hover:scale-110 transition-transform`}>
                <f.icon className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-heading font-black text-foreground mb-4 group-hover:text-primary transition-colors">
                {f.title}
              </h3>
              <p className="text-muted-foreground leading-loose text-md">
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
