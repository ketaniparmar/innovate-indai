import { create } from 'zustand';

export const useHospitalStore = create((set, get) => ({
  // Core Identity
  role: 'GUEST', // GUEST | LEAD | PRO
  project: null, // The fully hydrated DB object
  
  // Temporary Form State (Wizard)
  tempProject: {
    beds: '',
    cityTier: '',
    speciality: '',
    projectId: null,
  },

  // Actions
  updateTempProject: (data) => set((state) => ({ 
    tempProject: { ...state.tempProject, ...data } 
  })),

  setProject: (projectData) => set({ project: projectData }),
  
  setRole: (newRole) => set({ role: newRole }),

  // Telemetry Engine (Fires to DB without blocking UI)
  logEvent: async (eventName, metadata = {}) => {
    const state = get();
    const pid = state.project?.id || state.tempProject?.projectId;
    if (!pid) return;

    try {
      // Fire and forget - do not await
      fetch('/api/automation/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: pid,
          event_type: eventName,
          payload: metadata
        })
      }).catch(e => console.error("Telemetry silent fail:", e));
    } catch (e) {}
  }
}));