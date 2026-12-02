'use client';
import {createContext,useContext,useState,useEffect,ReactNode} from 'react';
import {studentAuth as supabase} from '@/lib/student-auth';
import type {Session} from '@supabase/supabase-js';

// other_universities exists once the 20261202000200 migration is applied.
export type Profile={username:string;university_slug:string;other_universities?:string[]};
const Context=createContext<{session:Session|null;profile:Profile|null;loading:boolean;error:string;refresh:()=>void}>({session:null,profile:null,loading:true,error:'',refresh:()=>{}});
export const useAccount=()=>useContext(Context);
export function AccountProvider({children}:{children:ReactNode}){
  const [session,setSession]=useState<Session|null>(null),[profile,setProfile]=useState<Profile|null>(null);
  const [loading,setLoading]=useState(true),[error,setError]=useState(''),[version,setVersion]=useState(0);
  useEffect(()=>{
    const client=supabase;
    if(!client){setLoading(false);setError('Supabase configuration is missing.');return}
    let generation=0;
    const {data}=client.auth.onAuthStateChange((_,next)=>{
      const turn=++generation;
      setSession(next);setProfile(null);setError('');setLoading(!!next);
      if(next)setTimeout(async()=>{
        const result=await client.from('student_profiles').select('*').eq('user_id',next.user.id).maybeSingle();
        if(turn===generation){setProfile(result.data);setError(result.error?'Your profile could not be loaded. Please retry.':'');setLoading(false)}
      },0);
    });
    return ()=>{generation++;data.subscription.unsubscribe()};
  },[version]);
  return <Context.Provider value={{session,profile,error,loading,refresh:()=>setVersion(v=>v+1)}}>{children}</Context.Provider>
}
