import { MessageSquare, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-white border-b border-border">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-2">
          <div className="bg-primary p-2 rounded-md">
            <MessageSquare className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="text-xl font-heading font-black tracking-tighter text-foreground uppercase">
            CRM<span className="text-primary">Flow</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center space-x-8">
          <a href="#features" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Platform</a>
          <a href="#pricing" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Pricing</a>
          <a href="#about" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">About</a>
          <a href="#faq" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Contact</a>
        </div>

        <div className="flex items-center space-x-4">
          <Link 
            to="/login" 
            className="flex items-center space-x-1 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors hover:bg-muted/50 rounded-md"
          >
            <LogIn className="w-3 h-3" />
            <span>Login</span>
          </Link>
          <Link 
            to="/register" 
            className="px-6 py-2 text-[10px] font-black uppercase tracking-widest bg-primary text-white rounded-md hover:bg-primary/90 transition-all active:scale-95 shadow-none"
          >
            Start Free
          </Link>
        </div>
      </div>
    </nav>
  );
}
