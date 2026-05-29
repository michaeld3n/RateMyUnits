'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap, CircleMarker, Popup } from 'react-leaflet';
import { useRouter } from 'next/navigation';
import 'leaflet/dist/leaflet.css';
import type { FeatureCollection } from 'geojson';

interface InteractiveWorldMapProps {
  theme: 'dark' | 'light';
}

interface University {
  name: string;
  slug: string;
  shortName: string;
}

interface CityData {
  name: string;
  coordinates: [number, number];
  universities: University[];
  status: 'active' | 'coming-soon';
}

const cityData: CityData[] = [
  {
    name: 'Sydney',
    coordinates: [-33.8688, 151.2093],
    status: 'active',
    universities: [
      { name: 'University of Sydney', slug: 'usyd', shortName: 'USYD' }
    ]
  },
  {
    name: 'Auckland',
    coordinates: [-36.8485, 174.7633],
    status: 'active',
    universities: [
      { name: 'University of Auckland', slug: 'uoa', shortName: 'UoA' }
    ]
  },
  {
    name: 'Perth',
    coordinates: [-31.9505, 115.8605],
    status: 'active',
    universities: [
      { name: 'University of Western Australia', slug: 'uwa', shortName: 'UWA' }
    ]
  },
  {
    name: 'Melbourne',
    coordinates: [-37.8136, 144.9631],
    status: 'coming-soon',
    universities: [
      { name: 'University of Melbourne', slug: 'unimelb', shortName: 'UniMelb' },
      { name: 'Monash University', slug: 'monash', shortName: 'Monash' }
    ]
  },
  {
    name: 'Brisbane',
    coordinates: [-27.4705, 153.0260],
    status: 'coming-soon',
    universities: [
      { name: 'University of Queensland', slug: 'uq', shortName: 'UQ' },
      { name: 'Queensland University of Technology', slug: 'qut', shortName: 'QUT' }
    ]
  },
  {
    name: 'Canberra',
    coordinates: [-35.2809, 149.1300],
    status: 'coming-soon',
    universities: [
      { name: 'Australian National University', slug: 'anu', shortName: 'ANU' }
    ]
  },
  {
    name: 'Dunedin',
    coordinates: [-45.8788, 170.5028],
    status: 'coming-soon',
    universities: [
      { name: 'University of Otago', slug: 'otago', shortName: 'Otago' }
    ]
  },
  {
    name: 'Wellington',
    coordinates: [-41.2865, 174.7762],
    status: 'coming-soon',
    universities: [
      { name: 'Victoria University of Wellington', slug: 'vuw', shortName: 'VUW' }
    ]
  },
  {
    name: 'Christchurch',
    coordinates: [-43.5321, 172.6362],
    status: 'coming-soon',
    universities: [
      { name: 'University of Canterbury', slug: 'canterbury', shortName: 'UC' }
    ]
  }
];

function MapController() {
  const map = useMap();
  
  useEffect(() => {
    // Wait for next tick to ensure map is fully initialized
    const timer = setTimeout(() => {
      if (map) {
        map.setView([-30, 150], 3);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [map]);
  
  return null;
}

function CityMarker({ city, theme }: { city: CityData; theme: 'dark' | 'light' }) {
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);
  const isActive = city.status === 'active';

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleUniversityClick = (slug: string) => {
    if (isActive) {
      router.push(`/university/${slug}`);
    }
  };

  return (
    <CircleMarker
      center={city.coordinates}
      radius={isMobile ? (isActive ? 4 : 3) : (isActive ? 8 : 6)}
      pathOptions={{
        fillColor: isActive 
          ? (theme === 'dark' ? '#10b981' : '#059669') // Green for active
          : (theme === 'dark' ? '#64748b' : '#94a3b8'),
        fillOpacity: isActive ? 1 : 0.7,
        color: '#fff',
        weight: isMobile ? 1 : 2,
        dashArray: isActive ? undefined : '4, 4'
      }}
      eventHandlers={{
        click: () => {
          // Click handled by popup
        }
      }}
    >
      <Popup className="custom-popup" minWidth={200}>
        <div style={{ 
          fontFamily: 'system-ui, -apple-system, sans-serif',
          minWidth: '180px'
        }}>
          <div style={{ 
            fontSize: '16px', 
            fontWeight: 'bold',
            marginBottom: '8px',
            paddingBottom: '8px',
            borderBottom: `2px solid ${isActive ? '#10b981' : '#f59e0b'}`
          }}>
            📍 {city.name}
          </div>
          <div style={{ marginBottom: '8px' }}>
            <span style={{ 
              color: isActive ? '#10b981' : '#f59e0b',
              fontSize: '12px',
              fontWeight: 'bold',
              textTransform: 'uppercase'
            }}>
              {isActive ? '✓ Active' : '⏳ Coming Soon'}
            </span>
          </div>
          <div style={{ 
            fontSize: '13px',
            fontWeight: '600',
            marginBottom: '6px',
            color: '#64748b'
          }}>
            Universities:
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {city.universities.map((uni) => (
              <button
                key={uni.slug}
                onClick={() => handleUniversityClick(uni.slug)}
                disabled={!isActive}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  textAlign: 'left',
                  fontSize: '13px',
                  fontWeight: '500',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: isActive ? 'pointer' : 'not-allowed',
                  backgroundColor: isActive ? '#eff6ff' : '#f1f5f9',
                  color: isActive ? '#1e40af' : '#94a3b8',
                  transition: 'all 0.2s',
                  opacity: isActive ? 1 : 0.6
                }}
                onMouseEnter={(e) => {
                  if (isActive) {
                    e.currentTarget.style.backgroundColor = '#dbeafe';
                    e.currentTarget.style.transform = 'translateX(2px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (isActive) {
                    e.currentTarget.style.backgroundColor = '#eff6ff';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }
                }}
              >
                {uni.shortName}
              </button>
            ))}
          </div>
        </div>
      </Popup>
    </CircleMarker>
  );
}

export default function InteractiveWorldMap({ theme }: InteractiveWorldMapProps) {
  const [geoData, setGeoData] = useState<FeatureCollection | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    
    fetch('https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json')
      .then(res => res.json())
      .then(data => setGeoData(data))
      .catch(err => console.error('Error loading map data:', err));
  }, []);

  if (!isClient || !geoData) {
    return (
      <div className={`w-full aspect-[16/9] rounded-2xl flex items-center justify-center ${
        theme === 'dark' ? 'bg-slate-800' : 'bg-gray-100'
      }`}>
        <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Loading map...</p>
      </div>
    );
  }

  const getCountryStyle = (feature: any) => {
    const countryName = feature.properties.name;
    
    if (countryName === 'Australia') {
      return {
        fillColor: theme === 'dark' ? '#3b82f6' : '#2563eb',
        fillOpacity: 0.7,
        color: theme === 'dark' ? '#60a5fa' : '#1d4ed8',
        weight: 2
      };
    }
    
    if (countryName === 'New Zealand') {
      return {
        fillColor: theme === 'dark' ? '#10b981' : '#059669',
        fillOpacity: 0.7,
        color: theme === 'dark' ? '#34d399' : '#047857',
        weight: 2
      };
    }
    
    return {
      fillColor: theme === 'dark' ? '#334155' : '#cbd5e1',
      fillOpacity: 0.3,
      color: theme === 'dark' ? '#475569' : '#94a3b8',
      weight: 0.5
    };
  };

  const onEachCountry = (feature: any, layer: any) => {
    const countryName = feature.properties.name;
    
    if (countryName === 'Australia' || countryName === 'New Zealand') {
      layer.bindPopup(`
        <div style="text-align: center;">
          <strong style="font-size: 16px;">${countryName === 'Australia' ? '🇦🇺' : '🇳🇿'} ${countryName}</strong><br/>
          <span style="color: #10b981; font-weight: bold;">✓ Active</span><br/>
          <span style="font-size: 12px;">${countryName === 'Australia' ? '2 Universities' : '1 University'}</span>
        </div>
      `);
    }
  };

  return (
    <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden relative z-10">
      <MapContainer
        style={{ height: '100%', width: '100%', background: theme === 'dark' ? '#1e293b' : '#dbeafe' }}
        zoom={3}
        center={[-30, 150]}
        zoomControl={true}
        scrollWheelZoom={true}
      >
        <MapController />
        <TileLayer
          url={theme === 'dark' 
            ? 'https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png'
            : 'https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png'
          }
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        {geoData && (
          <GeoJSON 
            data={geoData} 
            style={getCountryStyle}
            onEachFeature={onEachCountry}
          />
        )}
        
        {/* City Markers */}
        {cityData.map((city) => (
          <CityMarker key={city.name} city={city} theme={theme} />
        ))}
      </MapContainer>
      
      {/* Legend - positioned above map tiles with high z-index */}
      <div className={`absolute bottom-2 left-2 p-1.5 md:p-3 rounded-md md:rounded-lg shadow-lg backdrop-blur-md z-[1000] pointer-events-none ${
        theme === 'dark' ? 'bg-slate-800/95 text-white border border-slate-700' : 'bg-white/95 text-gray-900 border border-gray-200'
      }`}>
        <div className="flex items-center gap-1 md:gap-2 mb-1 md:mb-2 text-[8px] md:text-sm">
          <div className={`w-2 h-2 md:w-4 md:h-4 rounded ${theme === 'dark' ? 'bg-emerald-500' : 'bg-emerald-600'}`}></div>
          <span>Active Regions</span>
        </div>
        <div className="flex items-center gap-1 md:gap-2 text-[8px] md:text-sm">
          <div className={`w-2 h-2 md:w-4 md:h-4 rounded ${theme === 'dark' ? 'bg-slate-600' : 'bg-gray-300'}`}></div>
          <span>Coming Soon</span>
        </div>
      </div>
    </div>
  );
}
