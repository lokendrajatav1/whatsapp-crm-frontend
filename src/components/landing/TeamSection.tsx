import { motion } from 'framer-motion';
import { Mail, ShieldCheck } from 'lucide-react';

const teamMembers = [
  {
    name: "Alex Johnson",
    role: "Senior Lead Strategist",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
    desc: "10+ years of experience in sales automation and customer lifecycle management."
  },
  {
    name: "Sarah Chen",
    role: "AI Integration Lead",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
    desc: "Specialist in deploying large-scale WhatsApp automation and smart intent models."
  },
  {
    name: "Marcus Miller",
    role: "Solution Architect",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus",
    desc: "Expert in multi-tenant data structures and secure cloud API communications."
  }
];

export default function TeamSection() {
  return (
    <section id="about" className="py-24 bg-muted/10 relative">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center mb-20">
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-primary font-black uppercase tracking-[0.2em] text-xs mb-4 block"
          >
            Behind the Scenes
          </motion.span>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-heading font-black text-foreground mb-6"
          >
            Meet the <span className="text-primary">Experts</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground text-lg"
          >
            We're a team of developers, designers, and sales enthusiasts dedicated to 
            making business communication seamless.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {teamMembers.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group relative"
            >
              <div className="relative mb-8 aspect-square rounded-lg overflow-hidden border border-border group-hover:border-primary/50 transition-all">
                 <img 
                   src={m.image} 
                   alt={m.name} 
                   className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-110"
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                    <div className="flex space-x-3">
                       <ShieldCheck className="w-5 h-5 text-whatsapp" />
                       <span className="text-white text-[10px] uppercase font-black tracking-widest">Verified Expert</span>
                    </div>
                 </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl font-heading font-black text-foreground group-hover:text-primary transition-colors">
                  {m.name}
                </h3>
                <p className="text-primary text-[10px] font-black uppercase tracking-widest">
                  {m.role}
                </p>
                <p className="text-muted-foreground text-sm leading-relaxed pt-2">
                  {m.desc}
                </p>
              </div>

              <div className="flex items-center space-x-4 pt-6 opacity-0 group-hover:opacity-100 transition-all">
                 <a href="#" className="p-2 bg-muted/50 rounded-lg hover:bg-primary hover:text-white transition-all">
                    <Mail className="w-4 h-4" />
                 </a>
                 <a href="#" className="p-2 bg-muted/50 rounded-lg hover:bg-primary hover:text-white transition-all text-xs font-black uppercase tracking-widest px-4">
                    View Portfolio
                 </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
