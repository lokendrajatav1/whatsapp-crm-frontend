import { motion } from 'framer-motion';

export default function AppPreview() {
  return (
    <section className="py-24 relative overflow-hidden bg-muted/30">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-heading font-black text-foreground mb-6"
          >
            Powerful Dashboard, <span className="text-primary">Simplified.</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
          >
            Manage your entire sales pipeline, team performance, and customer conversations 
            from a single, intuitive interface designed for speed.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 40 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, type: "spring" }}
          className="relative group"
        >
          {/* Decorative frame */}
          <div className="absolute -inset-4 bg-gradient-to-r from-primary/10 to-cyan-accent/10 rounded-xl blur-2xl opacity-50 group-hover:opacity-100 transition-opacity"></div>
          
          <div className="relative glass p-2 rounded-lg border border-border overflow-hidden aspect-[16/10] md:aspect-[16/9]">
             <img 
               src="/images/dashboard-preview.png" 
               alt="CRM Flow Dashboard Preview" 
               className="w-full h-full object-cover rounded-md"
             />
             
             {/* Overlay elements for depth */}
             <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
             
             {/* Floating badge */}
             <div className="absolute bottom-10 right-10 glass p-4 rounded-lg border border-white/20 hidden md:block animate-bounce">
                <div className="flex items-center space-x-3">
                   <div className="w-10 h-10 bg-whatsapp/20 rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-whatsapp rounded-full animate-ping"></div>
                   </div>
                   <div>
                      <p className="text-[10px] uppercase tracking-widest font-black text-slate-500">Live Status</p>
                      <p className="text-sm font-bold text-foreground">12 New Leads Today</p>
                   </div>
                </div>
             </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
