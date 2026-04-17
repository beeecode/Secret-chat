import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testGenerate(username) {
    const newPass = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit numeric
    const expiresAt = new Date();
    expiresAt.setFullYear(expiresAt.getFullYear() + 100);

    const { data, error } = await supabase.from('admin_passes').insert([
    { 
        pass_hash: newPass, 
        username: username, 
        expires_at: expiresAt.toISOString(),
        is_revoked: false
    }
    ]).select();

    console.log("Generate Check:");
    console.log("Error:", error);
    console.log("Data:", data);
}

testGenerate('beecode_test');
