import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Loader2 } from "lucide-react";

// Fix for default marker icons in react-leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import L from 'leaflet';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

interface MapDisplayProps {
  lat: number;
  lon: number;
  label?: string;
}

// Component to recenter map when coordinates change
function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13, { animate: true });
  }, [center, map]);
  return null;
}

export function MapDisplay({ lat, lon, label }: MapDisplayProps) {
  const [mounted, setMounted] = useState(false);

  // Prevent SSR issues with Leaflet
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-[300px] rounded-xl border border-border bg-secondary/50 flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  // Dark mode tile layer (CartoDB Dark Matter)
  const tileUrl = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

  return (
    <div className="w-full h-[300px] rounded-xl overflow-hidden border border-border relative z-0">
      <MapContainer 
        center={[lat, lon]} 
        zoom={13} 
        scrollWheelZoom={false}
        className="w-full h-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={tileUrl}
        />
        <MapUpdater center={[lat, lon]} />
        <Marker position={[lat, lon]}>
          {label && (
            <Popup className="font-sans font-medium">
              {label}
            </Popup>
          )}
        </Marker>
      </MapContainer>
      
      {/* Overlay to give it a hacking terminal feel */}
      <div className="absolute inset-0 pointer-events-none border-[rgba(16,185,129,0.1)] border-[4px] z-10 rounded-xl mix-blend-overlay"></div>
    </div>
  );
}
