import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const SUPABASE_BUCKET =
  process.env.SUPABASE_STORAGE_BUCKET || "mag-images";

export const isSupabaseConfigured = Boolean(url && serviceKey);

/**
 * Server-side admin client (service-role). Use ONLY in server code / API routes.
 * Returns null when storage isn't configured so callers can degrade gracefully.
 */
export function getSupabaseAdmin() {
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
