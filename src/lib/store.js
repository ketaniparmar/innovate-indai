'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const DEFAULT_PROFILE = {
  projectName: 'Greenfield Hospital Project',
  projectMode: 'greenfield', // 'greenfield' | 'brownfield'
  city: 'Surat',
  cityTier: 'Tier 2 (Emerging)',
  speciality: 'Multispeciality',
  beds: 100,
  landAreaSqFt: 65000,
  builtUpAreaSqFt: 65000,
  floors: 4,
  occupancyTarget: 68,
  arpob: 15000,
  promoterEquityPct: 30,
  verifiedInputs: false,
  updatedAt: null,
};

const AREA_PER_BED_NORM = {
  Multispeciality: 650,
  'Mother & Child': 620,
  'Cardiac Centre': 750,
  'Oncology Care': 820,
};

const CAPEX_PER_BED_INR = {
  'Tier 1 (Metro)': 6800000,
  'Tier 2 (Emerging)': 5500000,
  'Tier 3 (Rural)': 4400000,
};

export function computeDerivedSnapshot(profile) {
  const beds = Math.max(10, Number(profile.beds) || 100);
  const normPerBed = AREA_PER_BED_NORM[profile.speciality] || 650;
  const recommendedAreaSqFt = beds * normPerBed;
  const builtUpAreaSqFt = Math.max(
    10000,
    Number(profile.builtUpAreaSqFt) || recommendedAreaSqFt
  );

  const tierCapexPerBed =
    CAPEX_PER_BED_INR[profile.cityTier] || CAPEX_PER_BED_INR['Tier 2 (Emerging)'];
  const modeMultiplier = profile.projectMode === 'brownfield' ? 0.72 : 1;
  const totalCapex = Math.round(beds * tierCapexPerBed * modeMultiplier);

  const sqFtPerBed = Math.round(builtUpAreaSqFt / beds);
  const nabhAreaGapSqFt = Math.max(0, recommendedAreaSqFt - builtUpAreaSqFt);
  const dailyOpd = Math.ceil(beds * 2.5);
  const totalFte = Math.ceil(beds * 3);

  return {
    beds,
    recommendedAreaSqFt,
    builtUpAreaSqFt,
    sqFtPerBed,
    nabhAreaGapSqFt,
    totalCapex,
    dailyOpd,
    totalFte,
  };
}

function buildProjectFromProfile(profile, existingId, existingStatus, existingLead) {
  const snap = computeDerivedSnapshot(profile);
  return {
    id: existingId || `proj-${Date.now()}`,
    status: existingStatus || 'LEAD',
    lead: existingLead || null,
    inputs: {
      projectName: profile.projectName,
      projectMode: profile.projectMode,
      city: profile.city,
      beds: snap.beds,
      speciality: profile.speciality,
      cityTier: profile.cityTier,
      landAreaSqFt: profile.landAreaSqFt,
      floors: profile.floors,
      occupancyTarget: profile.occupancyTarget,
      arpob: profile.arpob,
      promoterEquityPct: profile.promoterEquityPct,
      verifiedInputs: Boolean(profile.verifiedInputs),
    },
    feasibility: {
      totalBuiltUpArea: snap.builtUpAreaSqFt,
      recommendedAreaSqFt: snap.recommendedAreaSqFt,
      sqFtPerBed: snap.sqFtPerBed,
      nabhAreaGapSqFt: snap.nabhAreaGapSqFt,
      dailyOpd: snap.dailyOpd,
      totalFte: snap.totalFte,
    },
    financial: {
      totalCapex: snap.totalCapex,
    },
  };
}

export const useHospitalStore = create(
  persist(
    (set, get) => ({
      profile: { ...DEFAULT_PROFILE },
      // Replace the existing dprTier line in initial state:
dprTier: 'free', // 'free' | 'silver' | 'gold' | 'platinum'
      staleFlags: {
        boq: false,
        compliance: false,
        funding: false,
      },
      events: [],

      // Backward-compatible selectors/fields for existing pages & modules
      tempProject: {
        beds: DEFAULT_PROFILE.beds,
        cityTier: DEFAULT_PROFILE.cityTier,
        speciality: DEFAULT_PROFILE.speciality,
      },
      project: buildProjectFromProfile(DEFAULT_PROFILE, 'dev-session', 'LEAD', null),

      setDprTier: (tier) => {
  const allowed = ['free', 'silver', 'gold', 'platinum'];
  set({ dprTier: allowed.includes(tier) ? tier : 'free' });
},
      updateProfile: (patch) => {
        const current = get();
        const prevProfile = current.profile;
        const nextProfile = {
          ...prevProfile,
          ...patch,
          updatedAt: new Date().toISOString(),
        };

        // Sync built-up area automatically if beds/speciality changed and user hasn't locked manual area
        const scaleChanged =
          (patch.beds !== undefined && Number(patch.beds) !== Number(prevProfile.beds)) ||
          (patch.speciality !== undefined && patch.speciality !== prevProfile.speciality) ||
          (patch.cityTier !== undefined && patch.cityTier !== prevProfile.cityTier) ||
          (patch.projectMode !== undefined && patch.projectMode !== prevProfile.projectMode);

        if (scaleChanged && patch.builtUpAreaSqFt === undefined) {
          const norm = AREA_PER_BED_NORM[nextProfile.speciality] || 650;
          nextProfile.builtUpAreaSqFt = (Number(nextProfile.beds) || 100) * norm;
        }

        const nextProject = buildProjectFromProfile(
          nextProfile,
          current.project?.id,
          current.project?.status,
          current.project?.lead
        );

        set({
          profile: nextProfile,
          tempProject: {
            beds: nextProfile.beds,
            cityTier: nextProfile.cityTier,
            speciality: nextProfile.speciality,
          },
          project: nextProject,
          staleFlags: scaleChanged
            ? { boq: true, compliance: true, funding: true }
            : current.staleFlags,
        });
      },

      markModulesReconciled: () =>
        set({
          staleFlags: { boq: false, compliance: false, funding: false },
        }),

      // Preserves FeasibilityWizard & dashboard/page.tsx API
      setTempProject: (partial) => {
        get().updateProfile(partial);
      },

      syncProjectDB: (nextProject) => {
        if (!nextProject) return;
        const current = get();
        const mergedProfile = {
          ...current.profile,
          projectName: nextProject.inputs?.projectName || current.profile.projectName,
          projectMode: nextProject.inputs?.projectMode || current.profile.projectMode,
          city: nextProject.inputs?.city || current.profile.city,
          beds: Number(nextProject.inputs?.beds) || current.profile.beds,
          speciality: nextProject.inputs?.speciality || current.profile.speciality,
          cityTier: nextProject.inputs?.cityTier || current.profile.cityTier,
          landAreaSqFt:
            Number(nextProject.inputs?.landAreaSqFt) || current.profile.landAreaSqFt,
          builtUpAreaSqFt:
            Number(nextProject.feasibility?.totalBuiltUpArea) ||
            current.profile.builtUpAreaSqFt,
          updatedAt: new Date().toISOString(),
        };

        set({
          project: nextProject,
          profile: mergedProfile,
          tempProject: {
            beds: mergedProfile.beds,
            cityTier: mergedProfile.cityTier,
            speciality: mergedProfile.speciality,
          },
        });
      },

      logEvent: (name, payload = {}) => {
        const entry = {
          name,
          payload,
          at: new Date().toISOString(),
        };
        set((state) => ({
          events: [...state.events.slice(-49), entry],
        }));
      },
    }),
    {
      name: 'innovate-hospital-os-profile',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? window.localStorage : undefined
      ),
      partialize: (state) => ({
        profile: state.profile,
        dprTier: state.dprTier,
        staleFlags: state.staleFlags,
        project: state.project,
        tempProject: state.tempProject,
      }),
    }
  )
);