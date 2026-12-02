import {createClient} from '@supabase/supabase-js';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const studentAuth=url&&key?createClient(url,key,{
  auth:{flowType:'pkce',storageKey:'ratemyunits-student-session'}
}):null;
