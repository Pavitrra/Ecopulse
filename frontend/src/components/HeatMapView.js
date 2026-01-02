import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { useEffect, useState } from "react";
import L from "leaflet";
import { useAuth } from "./AuthContext";
import { useHotspots } from "./HotspotContext";

/* Fix Leaflet icons */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/* Recenter map */
function Recenter({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.setView(position, 14);
  }, [position, map]);
  return null;
}

/* Add hotspot on click */
function AddHotspot({ enabled, onAdd }) {
  useMapEvents({
    click(e) {
      if (enabled) onAdd(e.latlng);
    },
  });
  return null;
}

export default function HeatMapView() {
  const { user } = useAuth();
  const { hotspots, addHotspot, updateHotspot, deleteHotspot } = useHotspots();

  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    navigator.geolocation.watchPosition(
      (pos) => {
        setUserLocation([pos.coords.latitude, pos.coords.longitude]);
      },
      () => {}
    );
  }, []);

  const handleAddHotspot = (latlng) => {
    if (user.role === "Citizen") {
      addHotspot({
        id: Date.now(),
        lat: latlng.lat,
        lng: latlng.lng,
        issue: "Citizen reported hotspot",
        volunteers: 0,
        reportedBy: user.username || "Citizen",
        status: "Reported",
      });
    }
  };

  return (
    <>
      <h2>Environmental Hotspots</h2>

      <div className="card">
        <MapContainer
          center={userLocation || [17.385, 78.486]}
          zoom={13}
          className="map"
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Recenter position={userLocation} />

          {/* User location */}
          {userLocation && (
            <Marker position={userLocation}>
              <Popup>You are here</Popup>
            </Marker>
          )}

          {/* Shared Hotspots */}
          {hotspots.map((h) => (
            <Marker key={h.id} position={[h.lat, h.lng]}>
              <Popup>
                <b>{h.issue}</b>
                <br />
                Status: <b>{h.status}</b>
                <br />
                Volunteers: {h.volunteers}

                {user.role === "Citizen" && (
                  <button
                    onClick={() =>
                      updateHotspot(h.id, {
                        volunteers: h.volunteers + 1,
                      })
                    }
                  >
                    🤝 Join as Volunteer
                  </button>
                )}

                {user.role === "NGO" && (
                  <>
                    <select
                      value={h.status}
                      onChange={(e) =>
                        updateHotspot(h.id, { status: e.target.value })
                      }
                    >
                      <option>Reported</option>
                      <option>Action Planned</option>
                      <option>Resolved</option>
                    </select>

                    <button
                      style={{ background: "#e53935", marginTop: "6px" }}
                      onClick={() => deleteHotspot(h.id)}
                    >
                      🗑 Close Hotspot
                    </button>
                  </>
                )}
              </Popup>
            </Marker>
          ))}

          <AddHotspot
            enabled={user.role === "Citizen"}
            onAdd={handleAddHotspot}
          />
        </MapContainer>
      </div>
    </>
  );
}
