import { ArrowRight, MessageSquare, Shield, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Hero() {
  return (
    <div className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-7xl h-[1000px] pointer-events-none -z-10 opacity-20">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-whatsapp/40 blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full bg-cyan-accent/30 blur-[120px] delay-1000 animate-pulse"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center space-x-2 px-4 py-2 rounded-full border border-whatsapp/20 bg-whatsapp/5 text-whatsapp text-xs font-semibold tracking-wide uppercase mb-8">
            <span className="relative flex h-2 w-2 mr-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-whatsapp opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-whatsapp"></span>
            </span>
            Next-Gen WhatsApp CRM
          </span>
          
          <h1 className="text-5xl md:text-7xl font-heading font-extrabold text-white mb-8 tracking-tight leading-[1.1]">
            Turn Conversations into <br />
            <span className="text-gradient">Loyal Customers</span>
          </h1>
          
          <p className="max-w-2xl mx-auto text-lg md:text-xl text-gray-400 mb-12 leading-relaxed">
            The first WhatsApp-first CRM designed for SMBs to automate lead management, 
            follow-ups, and customer engagement without lifting a finger.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <button className="w-full sm:w-auto px-8 py-4 bg-whatsapp text-cyber-900 font-bold rounded-xl flex items-center justify-center group hover:shadow-[0_0_25px_rgba(37,211,102,0.4)] transition-all hover:-translate-y-1">
              Start Free Today
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="w-full sm:w-auto px-8 py-4 glass text-white font-semibold rounded-xl hover:bg-white/10 transition-all border border-white/5">
              Watch Demo
            </button>
          </div>
        </motion.div>

        {/* Features Floating Display */}
        <motion.div 
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 text-left max-w-6xl mx-auto"
        >
          {[
            { icon: Zap, title: "Instant Response", desc: "Automate initial replies with sub-second latency via WhatsApp Cloud API." },
            { icon: Shield, title: "Secure & Scalable", desc: "Multi-tenant architecture ensuring data isolation and enterprise-grade security." },
            { icon: MessageSquare, title: "AI-Powered", desc: "Smart lead qualification based on message intent and user behavior patterns." }
          ].map((f, i) => (
            <div key={i} className="glass p-8 rounded-2xl group hover:border-whatsapp/30 transition-colors">
              <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <f.icon className="w-6 h-6 text-whatsapp" />
              </div>
              <h3 className="text-xl font-heading font-bold text-white mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
