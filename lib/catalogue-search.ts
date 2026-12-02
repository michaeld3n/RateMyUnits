import { allUniversities, allUnits, allMajorsByDegree } from '@/lib/units-data';
import { usydDegrees } from '@/lib/data/usyd-units';
import { uoaDegrees } from '@/lib/data/uoa-units';
import { uwaDegrees } from '@/lib/data/uwa-units';
import { unswDegrees } from '@/lib/data/unsw-units';

export const degrees: Record<string,Record<string,string>> = {usyd:usydDegrees,uoa:uoaDegrees,uwa:uwaDegrees,unsw:unswDegrees};

export function searchCatalogue(query:string){
  const terms=query.trim().toLowerCase().split(/\s+/);
  const matches=(...text:string[])=>terms.every(term=>text.join(' ').toLowerCase().includes(term));
  const groups:Record<string,{name:string,context:string,href:string}[]>={Universities:[],Degrees:[],Majors:[],Units:[]};
  for(const c of allUniversities){
    const base='/university/'+c.slug, campus=c.slug.toUpperCase();
    if(matches(c.name,c.slug,c.location,...c.nicknames))groups.Universities.push({name:c.name,context:c.location,href:base});
    for(const [id,name] of Object.entries(degrees[c.slug])){
      const href=base+'/degree/'+id;
      if(matches(name,campus))groups.Degrees.push({name,context:campus,href});
      for(const major of allMajorsByDegree[c.slug][id]||[]){
        if(matches(major,campus))groups.Majors.push({name:major,context:campus+' · '+name,href:href+'?major='+encodeURIComponent(major)});
      }
    }
  }
  for(const unit of allUnits)if(matches(unit.code,unit.name,unit.universitySlug)){
    groups.Units.push({name:(unit.displayCode||unit.code)+' · '+unit.name,context:unit.university,href:'/university/'+unit.universitySlug+'/unit/'+unit.id});
  }
  return groups;
}
