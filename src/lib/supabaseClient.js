import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zrjubeudkqmgnhfrvkfg.supabase.co'; 
const supabaseAnonKey = 'sb_publishable_4yN7Qdn5gZA7NkwtnRhk8g_CX2Mx...'; // Dán key bạn vừa copy vào đây

export const supabase = createClient(supabaseUrl, supabaseAnonKey);