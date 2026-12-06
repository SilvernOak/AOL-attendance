import { createClient } from '@supabase/supabase-js';

// Server-only client for API routes and Server Components
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);