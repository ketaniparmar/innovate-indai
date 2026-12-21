import { supabase } from '../supabaseClient';

/**
 * ELITE REVENUE ENGINE - POLYMORPHIC TRACKER
 * Automatically detects argument order to prevent UUID type errors.
 */
export const trackEvent = async (arg1, arg2, arg3 = {}) => {
  let userId = null;
  let eventName = '';
  let metadata = {};

  // UUID detection (contains hyphens)
  const isUUID = (val) => typeof val === 'string' && val.includes('-');

  if (isUUID(arg1)) {
    userId = arg1;
    eventName = arg2;
    metadata = arg3;
  } else {
    userId = null; 
    eventName = arg1;
    metadata = arg2 || {};
  }

  try {
    const { error } = await supabase.from('job_events').insert([{
      user_id: userId, 
      event_type: eventName,
      metadata: { ...metadata, platform: 'innovate_india_os_v3', captured_at: new Date().toISOString() }
    }]);

    if (error) throw error;
    console.log(`✅ [REVENUE_LOG]: ${eventName}`);
  } catch (err) {
    console.error('[REVENUE_ENGINE_FAILURE]:', err.message);
  }
};