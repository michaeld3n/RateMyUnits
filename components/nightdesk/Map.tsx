'use client';
import dynamic from 'next/dynamic';
import {useTheme} from '@/contexts/ThemeContext';
const CampusMap=dynamic(()=>import('@/components/InteractiveWorldMap'),{ssr:false,loading:()=><p>Loading the campus map…</p>});
export default function Map(){const {theme}=useTheme();return <CampusMap theme={theme}/>}
