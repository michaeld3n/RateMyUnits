import {CatalogueResults,CatalogueSearch} from '@/components/nightdesk/Catalogue';
import AdUnit from '@/components/AdUnit';
export const metadata = {
  title: 'Search Units',
  description: 'Search RateMyUnits by unit code, unit name, degree, major or university to find student reviews and free study notes.',
  alternates: { canonical: '/search' },
};

export default async function SearchPage({searchParams}:{searchParams:Promise<{q?:string|string[]}>}){
 const {q}=await searchParams;const query=Array.isArray(q)?q[0]:q||'';
 return <main className="nd-page"><h1>Search the catalogue</h1><CatalogueSearch query={query}/><CatalogueResults query={query}/><AdUnit slot="9606330226"/></main>
}
