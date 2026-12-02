import Link from 'next/link';
import {allUniversities,allUnits} from '@/lib/units-data';
import {degrees,searchCatalogue} from '@/lib/catalogue-search';
export {CatalogueSearch} from './CatalogueSearch';
import { Search, MapPin, BookOpen, GraduationCap, Building2 } from 'lucide-react';

import CampusPhoto from '@/components/nightdesk/CampusPhoto';
export function CampusCards(){
  return <div className="nd-campuses">{allUniversities.map(c=><Link className="nd-campus" href={'/university/'+c.slug} key={c.slug}>
    <CampusPhoto slug={c.slug} name={c.name}/>
    <div><small><MapPin size={14}/> {c.location}</small><h3>{c.name}</h3><span>{Object.keys(degrees[c.slug]).length} degrees · {allUnits.filter(u=>u.universitySlug===c.slug).length} units</span></div>
  </Link>)}</div>
}
export function CatalogueResults({query}:{query:string}){
  const groups=searchCatalogue(query);
  if(!query.trim())return <p>Enter a name or unit code to search across campuses.</p>;
  if(!Object.values(groups).some(g=>g.length))return <p>No matches for “{query}”. Try a shorter name or code.</p>;
  return <>{Object.entries(groups).filter(([,items])=>items.length).map(([label,items])=><section key={label}><h2>{label} <small>{items.length}</small></h2><div className="nd-list">{items.map(item=><Link key={item.href} href={item.href}>{label==='Units'?<BookOpen/>:<GraduationCap/>}<span><strong>{item.name}</strong><small>{item.context}</small></span></Link>)}</div></section>)}</>
}
