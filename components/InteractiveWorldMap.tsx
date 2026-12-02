"use client";

import { useEffect } from "react";
import Link from "next/link";
import type { FeatureCollection } from "geojson";
import {
  MapContainer,
  GeoJSON,
  CircleMarker,
  Popup,
  Tooltip,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
// Australia and New Zealand features from johan/world.geo.json (Natural Earth).
import geography from "@/lib/data/campus-map.json";

const campuses = [
  {
    city: "Perth",
    slug: "uwa",
    name: "University of Western Australia",
    point: [-31.98, 115.819],
  },
  {
    city: "Sydney",
    slug: "usyd",
    name: "University of Sydney",
    point: [-33.889, 151.187],
  },
  {
    city: "Auckland",
    slug: "uoa",
    name: "University of Auckland",
    point: [-36.852, 174.769],
  },
] as const;

function Frame() {
  const map = useMap();
  useEffect(() => {
    const fit = () => {
      map.invalidateSize();
      map.fitBounds(
        [
          [-46, 111],
          [-12, 179],
        ],
        { padding: [12, 22], animate: false },
      );
    };
    const observer = new ResizeObserver(fit);
    observer.observe(map.getContainer());
    fit();
    return () => observer.disconnect();
  }, [map]);
  return null;
}
export default function InteractiveWorldMap({
  theme,
}: {
  theme: "dark" | "light";
}) {
  const dark = theme === "dark";
  return (
    <div className="campus-atlas">
      <MapContainer
        center={[-30, 145]}
        zoom={3}
        minZoom={1}
        maxZoom={7}
        zoomSnap={0.25}
        scrollWheelZoom={false}
        attributionControl={false}
        style={{ height: "clamp(240px,32vw,370px)" }}
      >
        <Frame />
        <GeoJSON
          data={geography as FeatureCollection}
          interactive={false}
          style={{
            color: dark ? "#737b98" : "#a39ab3",
            weight: 1.3,
            fillColor: dark ? "#383e53" : "#ddd9e8",
            fillOpacity: 1,
          }}
        />
        {campuses.map((c) => (
          <CircleMarker
            key={c.slug}
            center={[...c.point]}
            radius={6}
            pathOptions={{
              color: dark ? "#f0eaff" : "#482481",
              fillColor: dark ? "#a78bfa" : "#8a64c4",
              fillOpacity: 1,
              weight: 2,
            }}
          >
            <Tooltip permanent direction="bottom" offset={[0, 6]}>
              {c.city}
            </Tooltip>
            <Popup>
              <Link href={"/university/" + c.slug}>{c.name}</Link>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      <nav aria-label="Campuses on the map">
        {campuses.map((c) => (
          <Link key={c.slug} href={"/university/" + c.slug}>
            {c.city} <strong>{c.slug.toUpperCase()}</strong>
          </Link>
        ))}
      </nav>
    </div>
  );
}
