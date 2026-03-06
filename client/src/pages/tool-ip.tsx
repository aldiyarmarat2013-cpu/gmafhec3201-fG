import { MapPin } from "lucide-react";
import { ToolView } from "@/components/ui/tool-view";
import { useIpLookup } from "@/hooks/use-osint";
import { MapDisplay } from "@/components/map-display";

export default function IpTool() {
  const mutation = useIpLookup();

  // Look for lat/lon in common API response formats
  const renderMap = (data: any) => {
    if (!data) return null;
    
    // Attempt to extract coordinates (common patterns)
    const lat = data.lat || data.latitude || data.location?.lat;
    const lon = data.lon || data.longitude || data.lng || data.location?.lng;
    
    if (lat && lon) {
      const label = data.city ? `${data.city}, ${data.country || ''}` : "Target Location";
      return (
        <div className="bg-card border border-border rounded-2xl p-2 shadow-lg h-full">
           <div className="px-4 py-3 border-b border-border/50 mb-2 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm">Geospatial Fix</h3>
          </div>
          <MapDisplay lat={parseFloat(lat)} lon={parseFloat(lon)} label={label} />
        </div>
      );
    }
    return null;
  };

  return (
    <ToolView
      title="IP Geolocation"
      description="Pinpoint the physical location, ISP, ASN, and organizational details of any IPv4 or IPv6 address."
      placeholder="Enter IP address (e.g. 8.8.8.8)"
      icon={MapPin}
      mutation={mutation}
      renderCustomVisual={renderMap}
    />
  );
}
