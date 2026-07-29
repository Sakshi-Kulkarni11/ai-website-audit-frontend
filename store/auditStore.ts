import { create } from 'zustand';

interface Audit {
  id: string;
  websiteUrl: string;
  status: 'processing' | 'completed' | 'failed';
  createdAt: string;
}

interface AuditStore {
  audits: Audit[];
  currentAudit: Audit | null;
  addAudit: (audit: Audit) => void;
  setCurrentAudit: (audit: Audit | null) => void;
  removeAudit: (id: string) => void;
  updateAudit: (id: string, updates: Partial<Audit>) => void;
}

export const useAuditStore = create<AuditStore>((set) => ({
  audits: [],
  currentAudit: null,

  addAudit: (audit) =>
    set((state) => ({
      audits: [...state.audits, audit],
    })),

  setCurrentAudit: (audit) =>
    set(() => ({
      currentAudit: audit,
    })),

  removeAudit: (id) =>
    set((state) => ({
      audits: state.audits.filter((audit) => audit.id !== id),
    })),

  updateAudit: (id, updates) =>
    set((state) => ({
      audits: state.audits.map((audit) =>
        audit.id === id ? { ...audit, ...updates } : audit
      ),
    })),
}));
