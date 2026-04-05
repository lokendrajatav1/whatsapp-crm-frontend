import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Send, 
  Phone, 
  User, 
  Loader2, 
  Check, 
  CheckCheck,
  Image as ImageIcon,
  FileText,
  MoreVertical,
  Paperclip
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../lib/api';
import { useAuthStore } from '../store/auth';
import { io, Socket } from 'socket.io-client';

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
}

export default function Messages() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const [messages, setMessages] = useState<Message[]>([]);
  const [totalMessages, setTotalMessages] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [lead, setLead] = useState<Lead | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [leadRes, msgRes] = await Promise.all([
          api.get(`/leads/${id}`), 
          api.get(`/leads/${id}/messages`)
        ]);
        
        setLead(leadRes.data);
        // Extract data array from paginated response
        const messagesData = Array.isArray(msgRes.data.data) ? msgRes.data.data : [];
        setMessages(messagesData);
        setTotalMessages(msgRes.data.total || messagesData.length);
        setTotalPages(msgRes.data.pages || 1);
      } catch (err) {
        console.error('Failed to fetch chat data');
        setMessages([]);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchData();
  }, [id]);

  useEffect(() => {
    if (user?.business?.id) {
       // Strip /api from VITE_API_URL to get the socket server base
       const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
       const socketUrl = apiBase.replace('/api', '');
       
       socketRef.current = io(socketUrl, {
         query: { businessId: user.business.id },
         transports: ['websocket', 'polling']
       });

       socketRef.current.on('connect_error', (err) => {
         console.error('Socket connection error:', err.message);
       });

       socketRef.current.on('message:new', (data: { leadId: string, message: Message }) => {
         if (data.leadId === id) {
           setMessages(prev => {
             // Prevent duplicates if we already added it via the REST response
             if (prev.find(m => m.id === data.message.id)) return prev;
             return [...prev, data.message];
           });
         }
       });

       socketRef.current.on('message:status', (data: { messageId: string, status: Message['status'] }) => {
         setMessages(prev => prev.map(m => m.id === data.messageId ? { ...m, status: data.status } : m));
       });

       return () => {
         socketRef.current?.disconnect();
       };
    }
  }, [id, user?.business?.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const { data } = await api.post(`/leads/${id}/messages`, { content: newMessage });
      // We don't necessarily need to setMessages manually here if the socket emits it back,
      // but it feels snappier if we do. Logic above handles duplicates.
      setMessages(prev => [...prev, data]);
      setNewMessage('');
    } catch (err) {
      console.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-120px)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-whatsapp animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col max-w-4xl mx-auto space-y-4 animate-in fade-in duration-500">
      <div className="glass p-4 rounded-[32px] border border-white/5 flex items-center justify-between shadow-2xl">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => navigate('/leads')}
            className="p-2.5 hover:bg-white/5 rounded-2xl transition-all text-gray-500 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-whatsapp/20 to-emerald-500/10 flex items-center justify-center border border-whatsapp/20">
              <User className="w-6 h-6 text-whatsapp" />
            </div>
            <div>
              <h2 className="text-white font-bold text-lg tracking-tight">{lead?.name || 'Unknown Lead'}</h2>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-whatsapp animate-pulse" />
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Active Chat</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
           <button className="p-2.5 hover:bg-white/5 rounded-2xl transition-all text-gray-500">
             <Phone className="w-5 h-5" />
           </button>
           <button className="p-2.5 hover:bg-white/5 rounded-2xl transition-all text-gray-500">
             <MoreVertical className="w-5 h-5" />
           </button>
        </div>
      </div>

      <div className="flex-1 glass rounded-[40px] border border-white/5 overflow-y-auto p-8 space-y-6 shadow-2xl bg-cyber-900/40 relative">
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-cyber-900/60 to-transparent pointer-events-none z-10" />
        
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center">
               <Send className="w-10 h-10 text-gray-700 -rotate-12" />
            </div>
            <p className="text-gray-500 font-bold text-lg">Your shared inbox is ready.</p>
            <p className="text-gray-600 text-sm max-w-xs">Send a message to start the conversation with {lead?.name}.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex ${msg.direction === 'OUTBOUND' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[75%] rounded-[24px] px-5 py-4 text-sm shadow-xl relative ${
                msg.direction === 'OUTBOUND' 
                  ? 'bg-gradient-to-br from-whatsapp to-emerald-600 text-white rounded-tr-sm'
                  : 'glass border-white/5 text-gray-200 rounded-tl-sm'
              }`}>
                {msg.type === 'IMAGE' && msg.mediaUrl && (
                  <div className="mb-3 rounded-xl overflow-hidden border border-white/10">
                    <img src={`https://graph.facebook.com/v21.0/${msg.mediaUrl}`} alt="Attachment" className="w-full h-auto max-h-60 object-cover" />
                  </div>
                )}
                {msg.type === 'DOCUMENT' && (
                  <div className="mb-3 p-3 bg-white/5 rounded-xl border border-white/10 flex items-center space-x-3">
                    <FileText className="w-6 h-6 text-whatsapp" />
                    <span className="text-xs font-bold truncate flex-1">Document Attachment</span>
                  </div>
                )}
                
                <p className="leading-relaxed font-medium">{msg.content}</p>
                
                <div className={`flex items-center justify-end space-x-1.5 mt-2 ${msg.direction === 'OUTBOUND' ? 'text-white/60' : 'text-gray-500'}`}>
                  <span className="text-[10px] font-bold">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {msg.direction === 'OUTBOUND' && (
                    <StatusIcon status={msg.status} />
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
        <div ref={chatEndRef} />
      </div>

      <form 
        onSubmit={handleSendMessage}
        className="glass p-3 rounded-[32px] border border-white/5 flex items-center space-x-2 shadow-2xl bg-cyber-900/60 backdrop-blur-xl"
      >
        <button type="button" className="p-3.5 hover:bg-white/5 rounded-2xl transition-all text-gray-500 hover:text-whatsapp">
          <Paperclip className="w-6 h-6" />
        </button>
        <input 
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Message..."
          className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-gray-600 px-4 font-medium"
        />
        <button 
          type="submit"
          disabled={!newMessage.trim() || sending}
          className="bg-whatsapp w-14 h-14 rounded-2xl flex items-center justify-center hover:scale-105 active:scale-95 disabled:grayscale disabled:opacity-50 transition-all shadow-lg shadow-whatsapp/30"
        >
          {sending ? (
            <Loader2 className="w-6 h-6 text-cyber-900 animate-spin" />
          ) : (
            <Send className="w-6 h-6 text-cyber-900 -mr-1" />
          )}
        </button>
      </form>
    </div>
  );
}

function StatusIcon({ status }: { status: Message['status'] }) {
  if (status === 'SENT') return <Check className="w-3.5 h-3.5" />;
  if (status === 'DELIVERED') return <CheckCheck className="w-3.5 h-3.5" />;
  if (status === 'READ') return <CheckCheck className="w-3.5 h-3.5 text-blue-300" />;
  if (status === 'FAILED') return <span className="text-[10px] text-red-300 font-bold">!</span>;
  return null;
}
