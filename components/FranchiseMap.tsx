
"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

type FranchiseLocation = {
  _id: string;
  city: string;
  franchiseCount: number;
  latitude: number;
  longitude: number;
};

type FranchiseMapProps = {
  locations: FranchiseLocation[];
};

const pinColors = ["#ef4444", "#22c55e", "#a855f7"];

const createPinIcon = (color: string) =>
  L.divIcon({
    className: "franchise-pin-wrapper",
    html: `
      <div class="franchise-pin" style="--pin-color: ${color}">
        <span></span>
      </div>
    `,
    iconSize: [34, 42],
    iconAnchor: [17, 42],
    popupAnchor: [0, -38],
  });

export default function FranchiseMap({ locations }: FranchiseMapProps) {
  const validLocations = locations.filter(
    (location) =>
      Number.isFinite(location.latitude) &&
      Number.isFinite(location.longitude) &&
      location.latitude >= -90 &&
      location.latitude <= 90 &&
      location.longitude >= -180 &&
      location.longitude <= 180
  );

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#101010] p-2 shadow-[0_0_50px_rgba(249,115,22,0.08)]">
      <div className="relative overflow-hidden rounded-2xl">
        <MapContainer
          center={[22.5, 79]}
          zoom={4.5}
          minZoom={3}
          maxZoom={12}
          scrollWheelZoom
          className="h-[450px] w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          {validLocations.map((location, index) => (
            <Marker
              key={location._id}
              position={[location.latitude, location.longitude]}
              icon={createPinIcon(pinColors[index % pinColors.length])}
            >
              <Popup>
                <div className="min-w-[150px] text-center">
                  <h3 className="text-base font-bold">{location.city}</h3>
                  <p className="mt-1">
                    Franchises: <strong>{location.franchiseCount}</strong>
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        <div className="pointer-events-none absolute bottom-4 left-4 z-[1000] rounded-xl border border-white/10 bg-black/80 px-4 py-3 backdrop-blur-md">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[2px] text-orange-400">
            Map Legend
          </p>
          <div className="flex flex-wrap gap-3 text-xs text-white/80">
            <span className="flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-red-500" />
              Locations
            </span>
            <span className="flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-green-500" />
              Active
            </span>
            <span className="flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-purple-500" />
              Upcoming
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
