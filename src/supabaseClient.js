import { createClient } from '@supabase/supabase-js';

// These variables must be in your .env.local file
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    '❌ Missing Supabase Environment Variables. Check your .env.local file.'
  );
}

/**
 * THE CENTRAL SUPABASE CLIENT
 * This is used for all frontend operations: Auth, Realtime, and Table queries.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);