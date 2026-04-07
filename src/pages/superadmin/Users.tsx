import { useState, useEffect } from 'react';
import { Shield, Building2, User, Clock, Search, Filter, Key, MoreHorizontal } from 'lucide-react';
import api from '../../lib/api';
import { toast } from 'react-hot-toast';

interface UserRecord {
  id: string;
  email: string;
  role: string;
  createdAt: string;
  business?: {
    name: string;
  };
}

export default function Users() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data);
    } catch (err) {
      toast.error('Failed to load global user directory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(search.toLowerCase()) || 
    u.business?.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-heading font-black text-foreground mb-1 flex items-center">
            <Shield className="w-7 h-7 text-cyan-accent mr-3" />
            Our Platform Members
          </h2>
          <p className="text-muted-foreground font-bold uppercase text-[9px] tracking-[0.2em]">A complete look at everyone who uses our platform.</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-muted/50 rounded-xl border border-border text-center px-6 shadow-xl">
            <p className="text-xl font-black text-foreground">{users.length}</p>
            <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">People On Board</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-3 items-center">
        <div className="flex-1 w-full relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-cyan-accent transition-colors" />
          <input 
            type="text" 
            placeholder="Find someone by email or business..."
            className="w-full bg-muted/50 border border-border rounded-xl py-3 pl-12 pr-4 text-foreground focus:outline-none focus:ring-2 focus:ring-cyan-accent/20 focus:border-cyan-accent/30 transition-all font-bold placeholder-gray-700 shadow-xl text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="glass p-3 rounded-xl border border-border text-muted-foreground hover:text-foreground transition-all shadow-lg">
           <Filter className="w-5 h-5" />
        </button>
      </div>

      <div className="glass rounded-2xl border border-border overflow-hidden shadow-2xl bg-background/40 min-h-[400px]">
        {loading ? (
          <div className="h-[400px] flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-cyan-accent/20 border-t-cyan-accent rounded-full animate-spin"></div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="h-[400px] flex flex-col items-center justify-center space-y-4 opacity-30">
             <User className="w-16 h-16" />
             <p className="text-lg font-black uppercase tracking-widest font-heading">No one found here yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  <th className="px-6 py-4 text-[9px] font-black text-muted-foreground uppercase tracking-widest">Member</th>
                  <th className="px-6 py-4 text-[9px] font-black text-muted-foreground uppercase tracking-widest">Business Home</th>
                  <th className="px-6 py-4 text-[9px] font-black text-muted-foreground uppercase tracking-widest">Access Level</th>
                  <th className="px-6 py-4 text-[9px] font-black text-muted-foreground uppercase tracking-widest text-center">Joined On</th>
                  <th className="px-6 py-4 text-[9px] font-black text-muted-foreground uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-xl bg-muted/50 border border-border flex items-center justify-center text-foreground text-base font-black shadow-inner">
                          {user.email[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-black text-foreground group-hover:text-cyan-accent transition-colors">{user.email}</p>
                          <p className="text-[9px] text-gray-600 font-bold uppercase mt-0.5 tracking-tighter">ID: {user.id.split('-')[0]}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                         <Building2 className="w-3.5 h-3.5 text-cyan-accent/40" />
                         <span className="text-[11px] font-black text-muted-foreground">{user.business?.name || 'PLATFORM ROOT'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${
                        user.role === 'SUPER_ADMIN' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                        user.role === 'ADMIN' ? 'bg-primary/10 text-primary border-whatsapp/20' :
                        'bg-blue-400/10 text-blue-400 border-blue-400/20'
                      }`}>
                         {user.role === 'SUPER_ADMIN' ? 'Super Admin' : user.role === 'ADMIN' ? 'Admin' : 'Agent'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                       <p className="text-[11px] text-foreground font-bold">{new Date(user.createdAt).toLocaleDateString()}</p>
                       <p className="text-[9px] text-gray-600 font-bold uppercase mt-0.5 tracking-tighter"><Clock className="w-2.5 h-2.5 inline mr-1" /> {new Date(user.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <div className="flex items-center justify-end space-x-2">
                          <button 
                            onClick={() => toast.success('Key management coming soon')}
                            className="p-2 bg-muted/50 border border-border rounded-xl text-muted-foreground hover:text-cyan-accent transition-all hover:bg-cyan-accent/10 shadow-sm"
                          >
                             <Key className="w-3.5 h-3.5" />
                          </button>
                          <button className="p-2 bg-muted/50 border border-border rounded-xl text-muted-foreground hover:text-foreground transition-all">
                             <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
