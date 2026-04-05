import { MessageSquare, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 w-full z-50 glass border-b border-white/5">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-2">
          <div className="bg-whatsapp p-2 rounded-lg">
            <MessageSquare className="w-6 h-6 text-cyber-900" />
          </div>
          <span className="text-xl font-heading font-bold tracking-tight text-white hover:text-whatsapp transition-colors">
            CRM<span className="text-whatsapp">Flow</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center space-x-8">
          <Link to="/" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Platform</Link>
          <Link to="/" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Pricing</Link>
          <Link to="/" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">About</Link>
        </div>

        <div className="flex items-center space-x-4">
          <Link 
            to="/login" 
            className="flex items-center space-x-1 px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors hover:bg-white/5 rounded-full"
          >
            <LogIn className="w-4 h-4" />
            <span>Login</span>
          </Link>
          <Link 
            to="/register" 
            className="px-6 py-2 text-sm font-semibold bg-whatsapp text-cyber-900 rounded-full hover:bg-whatsapp/90 transition-all hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(37,211,102,0.3)]"
          >
            Start Free
          </Link>
        </div>
      </div>
    </nav>
  );
}
