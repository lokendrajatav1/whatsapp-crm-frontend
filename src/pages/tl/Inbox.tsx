import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Send, 
  Phone, 
  User, 
  Search,
  MoreVertical,
  Check,
  CheckCheck,
  Loader2,
  Paperclip,
  Image as ImageIcon
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../lib/api';
import { useSocketStore } from '../../store/socket';

const formatTime = (dateStr: string) => {
  try {
    return new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(dateStr));
  } catch (e) {
    return '--:--';
  }
};

interface Message {
  id: string;
  content: string;
  type: 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'SYSTEM' | 'AUTO' | 'MANUAL';
  direction: 'INBOUND' | 'OUTBOUND';
  status: 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';
  createdAt: string;
  mediaUrl?: string;
}

interface Lead {
  id: string;
  name: string;
  phone: string;
  status: string;
  updatedAt: string;
  lastMessage?: string;
  unreadCount?: number;
}

export default function Inbox() {
  const { id } = useParams();
  const navigate = useNavigate();
  const socket = useSocketStore(state => state.socket);
  
  const [leads, setLeads] = useState<Lead[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [lead, setLead] = useState<Lead | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState('');
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const { data } = await api.get('/leads');
        setLeads(Array.isArray(data.data) ? data.data : []);
      } catch (err) {
        console.error('Failed to fetch leads');
      } finally {
        setLoadingLeads(false);
      }
    };
    fetchLeads();
  }, []);

  useEffect(() => {
    const fetchMessages = async () => {
      if (!id) return;
      setLoadingMessages(true);
      try {
        const [leadRes, msgRes] = await Promise.all([
          api.get(`/leads/${id}`), 
          api.get(`/leads/${id}/messages`)
        ]);
        setLead(leadRes.data);
        setMessages(Array.isArray(msgRes.data.data) ? msgRes.data.data : []);
        setTimeout(scrollToBottom, 100);
      } catch (err) {
        console.error('Failed to fetch chat data');
      } finally {
        setLoadingMessages(false);
      }
    };
    fetchMessages();
  }, [id]);

  useEffect(() => {
    if (socket) {
       const handleNewMessage = (data: { leadId: string, message: Message }) => {
         if (data.leadId === id) {
           setMessages(prev => [...prev, data.message]);
           setTimeout(scrollToBottom, 100);
         }
         
         setLeads(prev => {
           const exists = prev.find(l => l.id === data.leadId);
           if (!exists) return prev;
           return prev.map(l => 
             l.id === data.leadId ? { ...l, lastMessage: data.message.content, updatedAt: data.message.createdAt } : l
           ).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
         });
       };

       const handleMessageStatus = (data: { messageId: string, status: Message['status'] }) => {
         setMessages(prev => prev.map(m => m.id === data.messageId ? { ...m, status: data.status } : m));
       };

       socket.on('message:new', handleNewMessage);
       socket.on('message:status', handleMessageStatus);

       return () => {
         socket.off('message:new', handleNewMessage);
         socket.off('message:status', handleMessageStatus);
       };
    }
  }, [id, socket]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !id || sending) return;

    setSending(true);
    try {
      const { data } = await api.post(`/leads/${id}/messages`, { content: newMessage });
      setMessages(prev => [...prev, data]);
      setNewMessage('');
      setTimeout(scrollToBottom, 50);
      
      setLeads(prev => prev.map(l => 
        l.id === id ? { ...l, lastMessage: newMessage, updatedAt: new Date().toISOString() } : l
      ).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()));
    } catch (err) {
      console.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const filteredLeads = leads.filter(l => 
    l.name.toLowerCase().includes(search.toLowerCase()) || 
    l.phone.includes(search)
  ).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return (
    <div className="h-[calc(100vh-100px)] flex bg-background rounded-lg border border-border overflow-hidden shadow-none">
      <div className={`w-full md:w-80 lg:w-96 border-r border-border flex flex-col ${id ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6 bg-muted/20 border-b border-border">
           <h2 className="text-xl font-heading font-black text-foreground mb-4">Quick Chats</h2>
           <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                placeholder="Search conversations..."
                className="w-full bg-background border border-border rounded-lg py-2.5 pl-10 pr-4 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-whatsapp/20 transition-all font-bold placeholder-gray-700"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
           </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-white/[0.02] scrollbar-hide">
           {loadingLeads ? (
             <div className="p-8 text-center text-muted-foreground font-bold uppercase text-[9px] tracking-widest text-cyber-50/20">Syncing...</div>
            ) : filteredLeads.length === 0 ? (
              <div className="p-8 text-center text-gray-700 font-bold uppercase text-[9px] tracking-widest">No conversations</div>
            ) : (
              filteredLeads.map((l) => (
                <div 
                  key={l.id}
                  onClick={() => navigate(`/tl/messages/${l.id}`)}
                  className={`p-5 flex items-center space-x-4 cursor-pointer transition-all hover:bg-muted/30 group ${id === l.id ? 'bg-primary/10 border-l-[3px] border-whatsapp' : ''}`}
                >
                   <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-foreground font-black text-lg shadow-none shrink-0 transition-transform group-hover:scale-105 ${id === l.id ? 'bg-primary text-primary-foreground' : 'bg-muted/50 border border-border'}`}>
                      {l.name[0]?.toUpperCase()}
                   </div>
                   <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                         <h4 className={`text-[11px] font-black uppercase tracking-tight truncate ${id === l.id ? 'text-primary' : 'text-foreground'}`}>{l.name}</h4>
                         <span className="text-[8px] font-bold text-gray-600 shrink-0">{formatTime(l.updatedAt)}</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground font-medium truncate pr-4">
                         {l.lastMessage || 'Open chat...'}
                      </p>
                   </div>
                </div>
              ))
            )}
        </div>
      </div>

      <div className={`flex-1 flex flex-col relative ${!id ? 'hidden md:flex' : 'flex'}`}>
         {id ? (
           <>
             <div className="p-5 bg-muted/20 border-b border-border flex items-center justify-between">
                <div className="flex items-center space-x-4">
                   <button onClick={() => navigate('/tl/messages')} className="p-2 md:hidden text-muted-foreground hover:text-foreground"><ArrowLeft /></button>
                   <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/20 border border-whatsapp/20 flex items-center justify-center text-primary text-sm font-black">
                         {lead?.name[0]?.toUpperCase()}
                      </div>
                      <div>
                         <h3 className="text-sm font-black text-foreground">{lead?.name}</h3>
                         <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest flex items-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse mr-1.5"></span>
                            {lead?.phone}
                         </p>
                      </div>
                   </div>
                </div>
                <div className="flex items-center space-x-2">
                   <button className="p-2.5 bg-muted/50 border border-border rounded-lg text-muted-foreground hover:text-foreground transition-all"><Phone className="w-4 h-4" /></button>
                   <button className="p-2.5 bg-muted/50 border border-border rounded-lg text-muted-foreground hover:text-foreground transition-all"><MoreVertical className="w-4 h-4" /></button>
                </div>
             </div>

             <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-white/5 scroll-smooth">
                {loadingMessages ? (
                  <div className="h-full flex items-center justify-center">
                     <Loader2 className="w-8 h-8 text-primary animate-spin opacity-20" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-10 blur-[0.5px]">
                     <ImageIcon className="w-20 h-20" />
                     <p className="text-xl font-heading font-black text-center">NO HISTORY WITH {lead?.name?.toUpperCase()}</p>
                  </div>
                ) : (
                  messages.map((m) => (
                    <motion.div 
                      key={m.id}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`flex ${m.direction === 'OUTBOUND' ? 'justify-end' : 'justify-start'}`}
                    >
                       <div className={`max-w-[75%] rounded-lg p-4 shadow-none ${m.direction === 'OUTBOUND' ? 'bg-gradient-to-br from-whatsapp/80 to-whatsapp text-primary-foreground rounded-tr-none' : 'bg-muted/50 border border-border text-foreground rounded-tl-none font-medium'}`}>
                          <p className="text-xs whitespace-pre-wrap leading-relaxed">{m.content}</p>
                          <div className={`mt-1.5 flex items-center justify-end space-x-1.5 ${m.direction === 'OUTBOUND' ? 'text-primary-foreground/40' : 'text-gray-600'}`}>
                             <span className="text-[8px] font-black uppercase tracking-tighter">{formatTime(m.createdAt)}</span>
                             {m.direction === 'OUTBOUND' && (
                                m.status === 'READ' ? <CheckCheck className="w-3 h-3 text-primary-foreground" /> : 
                                m.status === 'SENT' ? <Check className="w-3 h-3" /> : 
                                <CheckCheck className="w-3 h-3 opacity-30" />
                             )}
                          </div>
                       </div>
                    </motion.div>
                  ))
                )}
                <div ref={chatEndRef} />
             </div>

             <div className="p-6 bg-muted/20 border-t border-border">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-4 bg-background border border-border rounded-lg p-2 pl-4 shadow-none">
                   <button type="button" className="p-2 text-muted-foreground hover:text-foreground"><Paperclip className="w-4 h-4" /></button>
                   <input 
                      type="text" 
                      placeholder={`Message ${lead?.name.split(' ')[0]}...`}
                      className="flex-1 bg-transparent border-none focus:outline-none text-xs text-foreground font-bold placeholder-gray-700"
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                   />
                   <button 
                     type="submit"
                     disabled={sending || !newMessage.trim()}
                     className="bg-primary p-3 rounded-lg hover:brightness-110 transition-all active:scale-95 disabled:opacity-50"
                   >
                      {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                   </button>
                </form>
             </div>
           </>
         ) : (
           <div className="flex-1 flex flex-col items-center justify-center space-y-6 opacity-40">
              <div className="w-48 h-48 relative flex items-center justify-center">
                 <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-0 rounded-full border-2 border-dashed border-whatsapp/20"
                 />
                 <User className="w-16 h-16 text-primary" />
              </div>
              <div className="text-center">
                 <h2 className="text-xl font-heading font-black text-foreground mb-2">WHATSAPP CLOUD SYNC</h2>
                 <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">Pick a conversation to begin</p>
              </div>
           </div>
         )}
      </div>
    </div>
  );
}
