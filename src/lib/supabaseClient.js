import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zrjubeudkqmgnhfrvkfg.supabase.co'; 
const supabaseAnonKey = 'sb_publishable_4yN7qDn5gZA7NkwtnRHk8g_CX2MxyMi'; // Dán key bạn vừa copy vào đây

export const supabase = createClient(supabaseUrl, supabaseAnonKey);