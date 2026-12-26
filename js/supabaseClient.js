// ============================================================
// ClassBoard — Supabase client
// Project URL and anon/public key from Supabase Dashboard → Settings → API.
// IMPORTANT: use the project root URL, not the /rest/v1 endpoint.
// ============================================================
const SUPABASE_URL = "https://lvbgnvykmmkaqepmltuw.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx2YmdudnlrbW1rYXFlcG1sdHV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQzNjUxNjgsImV4cCI6MjA5OTk0MTE2OH0.FkZuflO_JGim0i6uzQ8kQJ84GVARlqFmZuk8N57Fb0E";

if (!window.supabase?.createClient) {
  throw new Error("Supabase SDK failed to load. Check your internet connection or CDN access.");
}

const classboardSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
