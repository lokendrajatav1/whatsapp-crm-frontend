import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';
import { toast } from 'sonner';
import { useAuthStore } from './auth';
import { useNotificationStore } from './notifications';

interface SocketState {
  socket: Socket | null;
  isConnected: boolean;
  connect: (businessId: string) => void;
  disconnect: () => void;
}

export const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  isConnected: false,
  connect: (businessId: string) => {
    const currentSocket = get().socket;
    if (currentSocket) return;

    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const socketUrl = apiBase.replace('/api', '');

    const socket = io(socketUrl, {
      query: { businessId },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    socket.on('connect', () => {
      set({ isConnected: true });
      console.log('Socket Connected:', socket.id);
    });

    // Real-time Event Handlers
    socket.on('lead:new', (lead: any) => {
      useNotificationStore.getState().addNotification({
        title: 'New Lead Acquired!',
        message: `${lead.name} from ${lead.source || 'WhatsApp'}`,
        type: 'success'
      });
      toast.success('New Lead Acquired!', {
        description: `${lead.name} from ${lead.source || 'WhatsApp'}`,
        duration: 5000,
      });
    });

    socket.on('message:new', (data: any) => {
      const title = data.leadName ? `Message: ${data.leadName}` : 'New Message';
      useNotificationStore.getState().addNotification({
        title,
        message: data.message.content || 'Media received',
        type: 'info'
      });
      toast.info(title, {
        description: data.message.content || 'Media received',
        duration: 4000,
      });
    });

    socket.on('lead:assigned', (data: any) => {
      const currentUserId = useAuthStore.getState().user?.id;
      if (data.agentId === currentUserId) {
        const title = 'Lead Assignment Sync';
        const message = data.leadName 
          ? `Operative, you are now managing: ${data.leadName}`
          : `You have been assigned ${data.count} new lead(s).`;

        useNotificationStore.getState().addNotification({
          title,
          message,
          type: 'success'
        });
        toast.success(title, {
          description: message,
          duration: 6000,
        });
      }
    });

    socket.on('reminder:due', (reminder: any) => {
      const currentUserId = useAuthStore.getState().user?.id;
      // Notify if it's assigned to the user or if they are admin
      const isAssigned = reminder.assignedToId === currentUserId;
      const isAdmin = useAuthStore.getState().user?.role === 'ADMIN' || useAuthStore.getState().user?.role === 'SUPER_ADMIN';

      if (isAssigned || isAdmin) {
        useNotificationStore.getState().addNotification({
          title: '⚡ Follow-up Due Now',
          message: `Reminder for ${reminder.leadName}: ${reminder.note}`,
          type: 'warning'
        });
        toast.warning('⚡ Follow-up Due Now', {
          description: `Reminder for ${reminder.leadName}: ${reminder.note}`,
          duration: 10000,
          action: {
            label: 'View Lead',
            onClick: () => window.location.href = `/leads?search=${reminder.leadName}`
          }
        });
      }
    });

    socket.on('notification', (data: any) => {
      useNotificationStore.getState().addNotification({
        title: data.title || 'Notification',
        message: data.message,
        type: 'info'
      });
      toast(data.title || 'Notification', {
        description: data.message,
        duration: 5000,
      });
    });

    socket.on('disconnect', () => {
      set({ isConnected: false });
      console.log('Socket Disconnected');
    });

    socket.on('connect_error', (error) => {
      console.error('Socket Connection Error:', error);
    });

    set({ socket });
  },
  disconnect: () => {
    get().socket?.disconnect();
    set({ socket: null, isConnected: false });
  }
}));
