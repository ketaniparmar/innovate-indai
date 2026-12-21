import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/**
 * INNOVATE INDAI - CENTRAL INTELLIGENCE STORE
 * Enterprise State Management for Clinical & Financial Data
 * Permanent Lock: v2.0.0 (Enterprise)
 */

export const useHospitalStore = create(
  persist(
    (set, get) => ({
      // --- CORE STATE ---
      project: null,      // The active, synchronized project (Status: 'LEAD' | 'PAID')
      tempProject: null,  // Capture zone for the Landing Page Wizard data
      isHydrated: false,  // Safety guard for Next.js hydration cycles
      sessionId: null,    // Tracks anonymous users before they become leads

      // --- ACTIONS: WIZARD & DATA CAPTURE ---
      
      setTempProject: (data) => {
        set({ tempProject: data });
        get().logEvent('WIZARD_DATA_CAPTURED', { beds: data.beds, specialty: data.speciality });
      },

      /**
       * Primary Data Bridge: Deep merges the project state.
       * Safeguards financial calculations from being accidentally overwritten.
       */
      syncProjectDB: (payload) => {
        set((state) => {
          // If no project exists, initialize a clean slate
          if (!state.project) {
            return { project: { ...payload, status: payload.status || 'LEAD' } };
          }

          // Deep merge for existing projects
          return {
            project: {
              ...state.project,
              ...payload,
              inputs: {
                ...state.project.inputs,
                ...(payload.inputs || {}),
              },
              financial: {
                ...state.project.financial,
                ...(payload.financial || {}),
              }
            }
          };
        });
      },

      /**
       * Status Controller: Upgrades a LEAD to a PAID project after checkout
       */
      upgradeToPaid: () => {
        const { project } = get();
        if (project) {
          set({ project: { ...project, status: 'PAID' } });
          get().logEvent('PROJECT_UPGRADED_TO_PAID', { projectId: project.id });
        }
      },

      // --- ACTIONS: UTILITIES ---

      /**
       * Telemetry Logger: Ready for PostHog, Mixpanel, or custom backend analytics
       */
      logEvent: (eventName, meta = {}) => {
        const timestamp = new Date().toISOString();
        const sessionId = get().sessionId || `sess_${Math.random().toString(36).substr(2, 9)}`;
        
        // Ensure session ID exists
        if (!get().sessionId) set({ sessionId });

        console.log(`[TELEMETRY] 📡 ${timestamp} | [${sessionId}] | ${eventName}`, meta);
        // TODO: Await fetch('/api/analytics', { method: 'POST', body: JSON.stringify({ eventName, meta, sessionId }) })
      },

      /**
       * System Reset: Wipes local data for a new client session.
       */
      resetStore: () => {
        set({ project: null, tempProject: null });
        localStorage.removeItem('innovate-india-storage');
        console.warn("🧹 System Core Reset: Ready for new client.");
      },

      setHydrated: () => set({ isHydrated: true }),
    }),
    {
      name: 'innovate-india-storage', 
      storage: createJSONStorage(() => localStorage),
      // Only persist necessary data. Exclude isHydrated to ensure clean boots.
      partialize: (state) => ({ 
        project: state.project, 
        tempProject: state.tempProject,
        sessionId: state.sessionId
      }),
    }
  )
);