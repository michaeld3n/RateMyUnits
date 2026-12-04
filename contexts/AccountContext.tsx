'use client';
import {createContext,useContext,useState,useEffect,useCallback,ReactNode} from 'react';
import {studentAuth as supabase} from '@/lib/student-auth';
import type {Session} from '@supabase/supabase-js';

// other_universities exists once the 20261202000200 migration is applied.
// username_changed_at exists once 20261203000400 is applied (14-day username lock).
export type Profile={username:string;university_slug:string;other_universities?:string[];username_changed_at?:string};
type AccountState={session:Session|null;profile:Profile|null;loading:boolean;error:string;
  /** Re-read the profile without signing in again or showing the loading state. */
  refresh:()=>Promise<void>;
  /** Show saved changes straight away (header My Uni, account card) before the re-read. */
  updateProfile:(changes:Partial<Profile>)=>void};
const Context=createContext<AccountState>({session:null,profile:null,loading:true,error:'',refresh:async()=>{},updateProfile:()=>{}});
export const useAccount=()=>useContext(Context);

export function AccountProvider({children}:{children:ReactNode}){
  const [session,setSession]=useState<Session|null>(null),[profile,setProfile]=useState<Profile|null>(null);
  const [loading,setLoading]=useState(true),[error,setError]=useState('');

  const loadProfile=useCallback(async(userId:string)=>{
    if(!supabase)return;
    const result=await supabase.from('student_profiles').select('*').eq('user_id',userId).maybeSingle();
    setProfile(result.data);
    setError(result.error?'Your profile could not be loaded. Please retry.':'');
  },[]);

  useEffect(()=>{
    const client=supabase;
    if(!client){setLoading(false);setError('Supabase configuration is missing.');return}
    let generation=0;
    let loadedFor='';
    const {data}=client.auth.onAuthStateChange((event,next)=>{
      // Token refreshes keep the same account: nothing to reload.
      if(event==='TOKEN_REFRESHED'){setSession(next);return}
      // The library re-announces the same sign-in when a tab regains focus: keep what is on screen.
      if(event==='SIGNED_IN'&&next&&next.user.id===loadedFor){setSession(next);return}
      const turn=++generation;
      loadedFor='';
      setSession(next);setProfile(null);setError('');setLoading(!!next);
      if(next)setTimeout(async()=>{
        const result=await client.from('student_profiles').select('*').eq('user_id',next.user.id).maybeSingle();
        if(turn===generation){if(!result.error)loadedFor=next.user.id;setProfile(result.data);setError(result.error?'Your profile could not be loaded. Please retry.':'');setLoading(false)}
      },0);
    });
    return ()=>{generation++;data.subscription.unsubscribe()};
  },[]);

  const refresh=useCallback(async()=>{if(session)await loadProfile(session.user.id)},[session,loadProfile]);
  const updateProfile=useCallback((changes:Partial<Profile>)=>setProfile(p=>p?{...p,...changes}:p),[]);
  return <Context.Provider value={{session,profile,error,loading,refresh,updateProfile}}>{children}</Context.Provider>
}
