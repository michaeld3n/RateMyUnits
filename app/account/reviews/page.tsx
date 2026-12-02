'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useAccount} from '@/contexts/AccountContext';
import {studentAuth as supabase} from '@/lib/student-auth';
import {allUnits} from '@/lib/units-data';
type Review={review_id:string;unit_code:string;campus:string;byline:string;moderation:string;submitted:string};
export default function MyReviews(){
 const {session,loading}=useAccount();const [rows,setRows]=useState<Review[]|null>(null),[error,setError]=useState('');
 useEffect(()=>{let active=true;setRows(null);setError('');if(session&&supabase)supabase.rpc('my_unit_reviews').then(({data,error})=>{if(active){setRows(data||[]);setError(error?'Your reviews could not be loaded.':'')}});return()=>{active=false}},[session]);
 return <main className="nd-page"><h1>My reviews</h1>{loading?<p>Loading…</p>:!session?<Link className="nd-primary" href="/account/create?next=/account/reviews">Sign in to see your reviews</Link>:error?<p role="alert">{error}</p>:!rows?<p>Loading reviews…</p>:!rows.length?<p>Your reviews will appear here after you submit one. <Link href="/explore">Find a unit</Link></p>:<div className="nd-list">{rows.map(r=>{const u=allUnits.find(u=>u.code===r.unit_code&&u.universitySlug===r.campus);return <Link key={r.review_id} href={'/university/'+r.campus+'/unit/'+(u?.id||r.unit_code.toLowerCase())}><span><strong>{u?.displayCode||r.unit_code} · {u?.name}</strong><small>{r.byline} · {r.moderation} · {new Date(r.submitted).toLocaleDateString('en-AU')}</small></span></Link>})}</div>}</main>
}
