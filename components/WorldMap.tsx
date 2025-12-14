'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { FeatureCollection } from 'geojson';

interface WorldMapProps {
  theme: 'dark' | 'light';
}

function MapController() {
  const map = useMap();
  
  useEffect(() => {
    // Center on Australia/NZ region
    map.setView([-30, 150], 3);
  }, [map]);
  
  return null;
}

export default function WorldMap({ theme }: WorldMapProps) {
  const [geoData, setGeoData] = useState<FeatureCollection | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsClient(true);
    
    // Check if mobile on mount
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    // Fetch simplified world GeoJSON
    fetch('https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json')
      .then(res => res.json())
      .then(data => setGeoData(data))
      .catch(err => console.error('Error loading map data:', err));
    
    return () => window.removeEventListener('resize', checkMobile);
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
    
    // Highlight Australia
    if (countryName === 'Australia') {
      return {
        fillColor: theme === 'dark' ? '#3b82f6' : '#2563eb',
        fillOpacity: 0.7,
        color: theme === 'dark' ? '#60a5fa' : '#1d4ed8',
        weight: 2
      };
    }
    
    // Highlight New Zealand
    if (countryName === 'New Zealand') {
      return {
        fillColor: theme === 'dark' ? '#10b981' : '#059669',
        fillOpacity: 0.7,
        color: theme === 'dark' ? '#34d399' : '#047857',
        weight: 2
      };
    }
    
    // Default style for other countries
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
        
        {/* City Markers - Active Regions */}
        {/* Sydney, Australia */}
        <CircleMarker
          center={[-33.8688, 151.2093]}
          radius={isMobile ? 4 : 8}
          pathOptions={{
            fillColor: theme === 'dark' ? '#10b981' : '#059669', // Green for active
            fillOpacity: 1,
            color: '#fff',
            weight: isMobile ? 1 : 2
          }}
        >
          <Popup>
            <div style={{ textAlign: 'center' }}>
              <strong style={{ fontSize: '14px' }}>📍 Sydney</strong><br/>
              <span style={{ fontSize: '12px' }}>USYD, UNSW</span><br/>
              <span style={{ color: '#10b981', fontSize: '11px', fontWeight: 'bold' }}>✓ Active</span>
            </div>
          </Popup>
        </CircleMarker>

        {/* Auckland, New Zealand */}
        <CircleMarker
          center={[-36.8485, 174.7633]}
          radius={isMobile ? 4 : 8}
          pathOptions={{
            fillColor: theme === 'dark' ? '#10b981' : '#059669', // Green for active
            fillOpacity: 1,
            color: '#fff',
            weight: isMobile ? 1 : 2
          }}
        >
          <Popup>
            <div style={{ textAlign: 'center' }}>
              <strong style={{ fontSize: '14px' }}>📍 Auckland</strong><br/>
              <span style={{ fontSize: '12px' }}>University of Auckland</span><br/>
              <span style={{ color: '#10b981', fontSize: '11px', fontWeight: 'bold' }}>✓ Active</span>
            </div>
          </Popup>
        </CircleMarker>

        {/* Coming Soon Markers */}
        {/* Melbourne, Australia */}
        <CircleMarker
          center={[-37.8136, 144.9631]}
          radius={isMobile ? 3 : 6}
          pathOptions={{
            fillColor: theme === 'dark' ? '#64748b' : '#94a3b8',
            fillOpacity: 0.7,
            color: '#fff',
            weight: isMobile ? 1 : 2,
            dashArray: '4, 4'
          }}
        >
          <Popup>
            <div style={{ textAlign: 'center' }}>
              <strong style={{ fontSize: '14px' }}>📍 Melbourne</strong><br/>
              <span style={{ fontSize: '12px' }}>UniMelb, Monash</span><br/>
              <span style={{ color: '#f59e0b', fontSize: '11px', fontWeight: 'bold' }}>⏳ Coming Soon</span>
            </div>
          </Popup>
        </CircleMarker>

        {/* Brisbane, Australia */}
        <CircleMarker
          center={[-27.4705, 153.0260]}
          radius={isMobile ? 3 : 6}
          pathOptions={{
            fillColor: theme === 'dark' ? '#64748b' : '#94a3b8',
            fillOpacity: 0.7,
            color: '#fff',
            weight: isMobile ? 1 : 2,
            dashArray: '4, 4'
          }}
        >
          <Popup>
            <div style={{ textAlign: 'center' }}>
              <strong style={{ fontSize: '14px' }}>📍 Brisbane</strong><br/>
              <span style={{ fontSize: '12px' }}>UQ, QUT</span><br/>
              <span style={{ color: '#f59e0b', fontSize: '11px', fontWeight: 'bold' }}>⏳ Coming Soon</span>
            </div>
          </Popup>
        </CircleMarker>

        {/* Canberra, Australia */}
        <CircleMarker
          center={[-35.2809, 149.1300]}
          radius={isMobile ? 3 : 6}
          pathOptions={{
            fillColor: theme === 'dark' ? '#64748b' : '#94a3b8',
            fillOpacity: 0.7,
            color: '#fff',
            weight: isMobile ? 1 : 2,
            dashArray: '4, 4'
          }}
        >
          <Popup>
            <div style={{ textAlign: 'center' }}>
              <strong style={{ fontSize: '14px' }}>📍 Canberra</strong><br/>
              <span style={{ fontSize: '12px' }}>ANU</span><br/>
              <span style={{ color: '#f59e0b', fontSize: '11px', fontWeight: 'bold' }}>⏳ Coming Soon</span>
            </div>
          </Popup>
        </CircleMarker>

        {/* Dunedin, New Zealand */}
        <CircleMarker
          center={[-45.8788, 170.5028]}
          radius={isMobile ? 3 : 6}
          pathOptions={{
            fillColor: theme === 'dark' ? '#64748b' : '#94a3b8',
            fillOpacity: 0.7,
            color: '#fff',
            weight: isMobile ? 1 : 2,
            dashArray: '4, 4'
          }}
        >
          <Popup>
            <div style={{ textAlign: 'center' }}>
              <strong style={{ fontSize: '14px' }}>📍 Dunedin</strong><br/>
              <span style={{ fontSize: '12px' }}>University of Otago</span><br/>
              <span style={{ color: '#f59e0b', fontSize: '11px', fontWeight: 'bold' }}>⏳ Coming Soon</span>
            </div>
          </Popup>
        </CircleMarker>

        {/* Wellington, New Zealand */}
        <CircleMarker
          center={[-41.2865, 174.7762]}
          radius={isMobile ? 3 : 6}
          pathOptions={{
            fillColor: theme === 'dark' ? '#64748b' : '#94a3b8',
            fillOpacity: 0.7,
            color: '#fff',
            weight: isMobile ? 1 : 2,
            dashArray: '4, 4'
          }}
        >
          <Popup>
            <div style={{ textAlign: 'center' }}>
              <strong style={{ fontSize: '14px' }}>📍 Wellington</strong><br/>
              <span style={{ fontSize: '12px' }}>Victoria University</span><br/>
              <span style={{ color: '#f59e0b', fontSize: '11px', fontWeight: 'bold' }}>⏳ Coming Soon</span>
            </div>
          </Popup>
        </CircleMarker>

        {/* Christchurch, New Zealand */}
        <CircleMarker
          center={[-43.5321, 172.6362]}
          radius={isMobile ? 3 : 6}
          pathOptions={{
            fillColor: theme === 'dark' ? '#64748b' : '#94a3b8',
            fillOpacity: 0.7,
            color: '#fff',
            weight: isMobile ? 1 : 2,
            dashArray: '4, 4'
          }}
        >
          <Popup>
            <div style={{ textAlign: 'center' }}>
              <strong style={{ fontSize: '14px' }}>📍 Christchurch</strong><br/>
              <span style={{ fontSize: '12px' }}>University of Canterbury</span><br/>
              <span style={{ color: '#f59e0b', fontSize: '11px', fontWeight: 'bold' }}>⏳ Coming Soon</span>
            </div>
          </Popup>
        </CircleMarker>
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
