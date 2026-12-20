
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

const createPinIcon = (color: string) => {
  return L.divIcon({
    className: "",
    html: `
      <div style="
        width: 30px;
        height: 30px;
        background: ${color};
        border: 3px solid white;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 3px 10px rgba(0,0,0,0.4);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: 8px;
          height: 8px;
          background: white;
          border-radius: 50%;
        "></div>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30],
  });
};

export default function FranchiseMap({
  locations,
}: FranchiseMapProps) {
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
    <div className="overflow-hidden rounded-2xl border border-slate-700">
      <MapContainer
        center={[22.5, 79]}
        zoom={4.5}
        scrollWheelZoom={true}
        className="h-[450px] w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {validLocations.map((location, index) => (
          <Marker
            key={location._id}
            position={[location.latitude, location.longitude]}
            icon={createPinIcon(
              pinColors[index % pinColors.length]
            )}
          >
            <Popup>
              <div className="min-w-[140px] text-center">
                <h3 className="text-base font-bold">
                  {location.city}
                </h3>
                <p className="mt-1">
                  Franchises: <strong>{location.franchiseCount}</strong>
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
