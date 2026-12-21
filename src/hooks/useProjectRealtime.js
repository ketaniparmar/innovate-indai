'use client';

import { useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useHospitalStore } from '../store';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export function useProjectRealtime(projectId) {
  const { syncProjectDB } = useHospitalStore();

  useEffect(() => {
    if (!projectId) return;

    // 1. Subscribe to the 'projects' table for THIS specific project ID
    const channel = supabase
      .channel(`project_changes_${projectId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'projects',
          filter: `id=eq.${projectId}`,
        },
        (payload) => {
          console.log('[REALTIME_UPDATE]: Project state changed', payload.new);
          // 2. Atomic sync to Zustand store
          syncProjectDB(payload.new);
        }
      )
      .subscribe();

    // 3. Cleanup on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, [projectId, syncProjectDB]);
}