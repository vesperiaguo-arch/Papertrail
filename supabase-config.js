export const SUPABASE_URL = 'https://rmhfclvwgavpszditdsv.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_ltaNA7nnVozoSCOcZIjg';

export const isSupabaseConfigured = () =>
  !SUPABASE_URL.includes('YOUR_PROJECT') &&
  SUPABASE_ANON_KEY !== 'YOUR_PUBLIC_ANON_KEY';
