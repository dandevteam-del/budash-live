import { useState, useEffect, useMemo, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Link } from "react-router-dom";
import { Search, Navigation, Star, Truck, Tag } from "lucide-react";
import "leaflet/dist/leaflet.css";
import type { Tables } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";

// Fix default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const userIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

type Dispensary = Tables<"dispensaries">;

interface Deal {
  id: string;
  title: string;
  discount_percent: number | null;
  discount_amount: number | null;
  dispensary_id: string;
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 3959;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function FlyTo({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 1.2 });
  }, [center, zoom, map]);
  return null;
}

interface Props {
  dispensaries: Dispensary[];
}

export default function DispensaryMap({ dispensaries }: Props) {
  const [address, setAddress] = useState("");
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([41.7945, -86.7453]); // New Buffalo
  const [mapZoom, setMapZoom] = useState(11);
  const [searching, setSearching] = useState(false);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [closest, setClosest] = useState<(Dispensary & { distance: number; bestDeal?: Deal })[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load active deals
  useEffect(() => {
    supabase
      .from("deals")
      .select("id, title, discount_percent, discount_amount, dispensary_id")
      .eq("active", true)
      .then(({ data }) => {
        if (data) setDeals(data);
      });
  }, []);

  // Compute closest dispensaries when user position changes
  useEffect(() => {
    if (!userPos) {
      setClosest([]);
      return;
    }
    const withDist = dispensaries
      .filter((d) => d.latitude && d.longitude)
      .map((d) => ({
        ...d,
        distance: haversine(userPos[0], userPos[1], Number(d.latitude), Number(d.longitude)),
        bestDeal: deals
          .filter((deal) => deal.dispensary_id === d.id)
          .sort((a, b) => (b.discount_percent ?? b.discount_amount ?? 0) - (a.discount_percent ?? a.discount_amount ?? 0))[0],
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5);
    setClosest(withDist);
  }, [userPos, dispensaries, deals]);

  const handleSearch = async () => {
    if (!address.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1&countrycodes=us`
      );
      const data = await res.json();
      if (data.length > 0) {
        const pos: [number, number] = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
        setUserPos(pos);
        setMapCenter(pos);
        setMapZoom(13);
      }
    } finally {
      setSearching(false);
    }
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    setSearching(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserPos(p);
        setMapCenter(p);
        setMapZoom(13);
        setSearching(false);
      },
      () => setSearching(false)
    );
  };

  const mapped = useMemo(
    () => dispensaries.filter((d) => d.latitude && d.longitude),
    [dispensaries]
  );

  return (
    <div className="mb-12">
      <div className="bg-card border border-secondary/50 rounded-xl overflow-hidden">
        {/* Search bar */}
        <div className="p-4 sm:p-6 border-b border-secondary/50">
          <h2
            className="text-foreground text-lg sm:text-xl font-bold uppercase tracking-widest mb-4"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Find Nearest Dispensary
          </h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Enter ZIP code or address..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="w-full bg-background border border-secondary rounded-lg pl-10 pr-4 py-3 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={searching}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg text-xs font-semibold uppercase tracking-widest transition-colors hover:bg-primary/90 disabled:opacity-50"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {searching ? "Searching..." : "Search"}
            </button>
            <button
              onClick={handleLocateMe}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-secondary text-foreground rounded-lg text-xs font-semibold uppercase tracking-widest transition-colors hover:bg-secondary/80"
              style={{ fontFamily: "var(--font-display)" }}
            >
              <Navigation className="w-3.5 h-3.5" /> Near Me
            </button>
          </div>
        </div>

        {/* Map + results */}
        <div className="flex flex-col lg:flex-row">
          {/* Map */}
          <div className="w-full lg:w-2/3 h-[400px] lg:h-[500px]">
            <MapContainer
              center={mapCenter}
              zoom={mapZoom}
              scrollWheelZoom={true}
              className="h-full w-full z-0"
              style={{ background: "hsl(var(--background))" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <FlyTo center={mapCenter} zoom={mapZoom} />

              {userPos && <Marker position={userPos} icon={userIcon}><Popup>Your Location</Popup></Marker>}

              {mapped.map((d) => (
                <Marker key={d.id} position={[Number(d.latitude), Number(d.longitude)]}>
                  <Popup>
                    <div className="min-w-[180px]">
                      <strong className="text-sm">{d.name}</strong>
                      <br />
                      <span className="text-xs text-gray-600">{d.address_1 || `${d.city}, ${d.state}`}</span>
                      {d.rating != null && d.rating > 0 && (
                        <div className="text-xs mt-1">⭐ {Number(d.rating).toFixed(1)}</div>
                      )}
                      <a
                        href={`/dispensary/${d.slug}`}
                        className="text-xs text-blue-600 underline mt-1 inline-block"
                      >
                        View Menu →
                      </a>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          {/* Closest results sidebar */}
          <div className="w-full lg:w-1/3 max-h-[500px] overflow-y-auto border-t lg:border-t-0 lg:border-l border-secondary/50">
            {closest.length > 0 ? (
              <div>
                <div className="px-4 py-3 border-b border-secondary/50">
                  <h3
                    className="text-foreground text-sm font-bold uppercase tracking-widest"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Closest to You
                  </h3>
                </div>
                {closest.map((d, i) => (
                  <Link
                    key={d.id}
                    to={`/dispensary/${d.slug}`}
                    className="block px-4 py-4 border-b border-secondary/30 hover:bg-secondary/20 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-primary text-xs font-bold" style={{ fontFamily: "var(--font-display)" }}>
                            #{i + 1}
                          </span>
                          <h4
                            className="text-foreground text-sm font-bold uppercase tracking-wide truncate"
                            style={{ fontFamily: "var(--font-display)" }}
                          >
                            {d.name}
                          </h4>
                        </div>
                        <p className="text-muted-foreground text-xs mt-1">
                          {d.distance.toFixed(1)} mi away
                        </p>
                        <div className="flex items-center gap-3 mt-2">
                          {d.rating != null && d.rating > 0 && (
                            <div className="flex items-center gap-1">
                              <Star className="w-3 h-3 text-primary fill-primary" />
                              <span className="text-foreground text-xs font-semibold">
                                {Number(d.rating).toFixed(1)}
                              </span>
                            </div>
                          )}
                          {d.delivery_available && (
                            <div className="flex items-center gap-1">
                              <Truck className="w-3 h-3 text-primary" />
                              <span className="text-primary text-xs font-semibold">
                                {d.delivery_fee === 0 ? "Free" : `$${d.delivery_fee}`}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    {d.bestDeal && (
                      <div className="mt-2 flex items-center gap-1.5 bg-primary/10 rounded px-2 py-1.5">
                        <Tag className="w-3 h-3 text-primary" />
                        <span className="text-primary text-xs font-semibold truncate" style={{ fontFamily: "var(--font-display)" }}>
                          {d.bestDeal.title}
                          {d.bestDeal.discount_percent ? ` — ${d.bestDeal.discount_percent}% OFF` : ""}
                        </span>
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full py-12 px-6 text-center">
                <Navigation className="w-10 h-10 text-muted-foreground/30 mb-3" />
                <p className="text-muted-foreground text-sm">
                  Enter your address or ZIP code to find the closest dispensaries with the best deals
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
