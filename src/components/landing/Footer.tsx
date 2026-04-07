import { MessageSquare, Globe, Share2, Info, Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="pt-24 pb-12 bg-white dark:bg-black/20 border-t border-border">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
          <div className="col-span-1 lg:col-span-1 space-y-6">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-primary p-2 rounded-lg">
                <MessageSquare className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-2xl font-heading font-black tracking-tight text-foreground">
                CRM<span className="text-primary">Flow</span>
              </span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-sm">
              The world's first WhatsApp-first CRM designed specifically for high-growth 
              SMBs and enterprises looking to automate customer relations and sales pipelines.
            </p>
            <div className="flex items-center space-x-4">
              {[Globe, Share2, Info].map((Icon, i) => (
                <a 
                  key={i} 
                  href="#" 
                  className="w-10 h-10 border border-border rounded-lg flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white hover:border-primary transition-all"
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="text-foreground font-heading font-black text-xs uppercase tracking-[0.2em]">Platform</h4>
            <ul className="space-y-3">
              {['Leads Management', 'Sales Automation', 'Team Inbox', 'Analytics', 'Enterprise Features'].map((item, i) => (
                <li key={i}>
                  <Link to="/" className="text-muted-foreground text-sm font-semibold hover:text-primary transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6">
            <h4 className="text-foreground font-heading font-black text-xs uppercase tracking-[0.2em]">Resources</h4>
            <ul className="space-y-3">
              {['API Docs', 'Help Center', 'Blog', 'Case Studies', 'Pricing'].map((item, i) => (
                <li key={i}>
                  <Link to="/" className="text-muted-foreground text-sm font-semibold hover:text-primary transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6">
            <h4 className="text-foreground font-heading font-black text-xs uppercase tracking-[0.2em]">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start space-x-3 text-muted-foreground text-sm font-semibold group cursor-pointer hover:text-primary transition-colors">
                <Mail className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                <span>support@crmflow.ai</span>
              </li>
              <li className="flex items-start space-x-3 text-muted-foreground text-sm font-semibold group cursor-pointer hover:text-primary transition-colors">
                <Phone className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                <span>+1 (888) WhatsApp-CRM</span>
              </li>
              <li className="flex items-start space-x-3 text-muted-foreground text-sm font-semibold group cursor-pointer hover:text-primary transition-colors">
                <MapPin className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                <span>456 Innovation Ave, <br />San Francisco, CA 94103</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-12 border-t border-border flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em]">
            &copy; 2026 CRM Flow AI. Built with ❤️ for Global SMBs.
          </p>
          <div className="flex items-center space-x-8">
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((item, i) => (
              <Link key={i} to="/" className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] hover:text-primary transition-colors">
                {item}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
