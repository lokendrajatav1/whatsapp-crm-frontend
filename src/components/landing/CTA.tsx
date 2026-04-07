import { motion } from 'framer-motion';
import { ArrowRight, MessageSquare, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CTA() {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-primary/10 blur-[120px] rounded-full rotate-12"></div>
      </div>

      <div className="container mx-auto px-6">
        <div className="glass p-12 md:p-20 rounded-xl border border-primary/20 bg-gradient-to-br from-card to-primary/5 text-center relative overflow-hidden">
          {/* Floating Icons */}
          <motion.div 
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-10 left-10 p-4 bg-whatsapp/10 rounded-lg hidden lg:block"
          >
            <MessageSquare className="w-8 h-8 text-primary" />
          </motion.div>
          <motion.div 
            animate={{ y: [0, 20, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-10 right-10 p-4 bg-cyan-accent/10 rounded-lg hidden lg:block"
          >
            <Zap className="w-8 h-8 text-cyan-accent" />
          </motion.div>

          <div className="max-w-3xl mx-auto space-y-8 relative z-10">
            <motion.h2 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="text-4xl md:text-6xl font-heading font-black text-foreground tracking-tight leading-tight"
            >
              Ready to <span className="text-primary">Dominate</span> your <br className="hidden md:block" />
              WhatsApp Pipeline?
            </motion.h2>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-lg text-muted-foreground font-medium"
            >
              Join 500+ businesses who have automated their customer relations with CRMFlow. 
              Start your 14-day free trial today. No credit card required.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6 pt-4"
            >
              <Link 
                to="/register" 
                className="w-full sm:w-auto px-10 py-5 bg-primary text-white font-black uppercase tracking-widest text-xs rounded-lg flex items-center justify-center group transition-all hover:-translate-y-1 active:scale-95 shadow-none"
              >
                Create Free Account
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button 
                className="w-full sm:w-auto px-10 py-5 glass border border-border text-foreground font-black uppercase tracking-widest text-xs rounded-lg hover:bg-white/10 transition-all hover:-translate-y-1 active:scale-95"
              >
                Schedule a Demo
              </button>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="pt-12 flex items-center justify-center space-x-12 opacity-50 grayscale hover:grayscale-0 transition-all duration-700"
            >
              {/* Fake Trust Badges / Logos */}
              <div className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground border-r border-border pr-12 hidden md:block">Trusted by leaders</div>
              <div className="flex space-x-8">
                 <div className="font-heading font-black text-xl italic tracking-tighter">LOOM</div>
                 <div className="font-heading font-black text-xl tracking-tighter">AcmeCorp</div>
                 <div className="font-heading font-black text-xl italic tracking-tighter">ZEKRA</div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
