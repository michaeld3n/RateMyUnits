"use client";

import {useEffect,useState} from "react";
import {studentAuth} from "@/lib/student-auth";

type CreditBalance = {review_points:number;resource_points:number;total:number};
export default function AccountCredits() {
  const [score,setScore] = useState<CreditBalance|null>(null);
  const [error,setError] = useState(false);
  const [retry,setRetry] = useState(0);
  useEffect(()=>{
    let active=true;
    async function load(){
      const response=await studentAuth?.rpc("my_karma").single<CreditBalance>();
      if(active){
        setScore(response?.data ?? null);
        setError(!response?.data);
      }
    }
    load();
    window.addEventListener("focus",load);
    return ()=>{active=false;window.removeEventListener("focus",load)};
  },[retry]);
  return <section className="nd-panel credits-panel" aria-labelledby="credits-heading">
    <h2 id="credits-heading">My Credits</h2>
    <p>Credits are mostly for fun: a thank-you from students your advice helped. Each approved review earns 5 Credits and each approved study resource earns 10. On an approved review, a helpful vote earns 1 Credit and an unhelpful vote subtracts 0.5. On an approved study resource, those votes count as +2 and −1.</p>
    <p className="credits-later">We might add leaderboards and giveaways later. Nothing is planned yet, and you never need Credits to use the site.</p>
    {score?<dl>{[["Reviews",score.review_points],["Resources",score.resource_points],["Total Credits",score.total]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value.toLocaleString()}</dd></div>)}</dl>:
      error?<p role="status">Your Credits total is temporarily unavailable. <button type="button" onClick={()=>setRetry(x=>x+1)}>Try again</button></p>:<p role="status">Loading your Credits…</p>}
  </section>;
}
