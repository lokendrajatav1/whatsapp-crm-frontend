import { create } from 'zustand';

interface ModalState {
  isLeadModalOpen: boolean;
  openLeadModal: () => void;
  closeLeadModal: () => void;
  refreshTrigger: number;
  triggerRefresh: () => void;
}

export const useModalStore = create<ModalState>((set) => ({
  isLeadModalOpen: false,
  openLeadModal: () => set({ isLeadModalOpen: true }),
  closeLeadModal: () => set({ isLeadModalOpen: false }),
  refreshTrigger: 0,
  triggerRefresh: () => set((state) => ({ refreshTrigger: state.refreshTrigger + 1 })),
}));
