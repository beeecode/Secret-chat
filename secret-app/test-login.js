import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testLogin(username, pass) {
    const { data, error } = await supabase
      .from('admin_passes')
      .select('expires_at, is_revoked, stored_fingerprint')
      .eq('pass_hash', pass)
      .eq('username', username)
      .single();

    console.log("Login Check:");
    console.log("Error:", error);
    console.log("Data:", data);
}

testLogin('beecode', '213791');
