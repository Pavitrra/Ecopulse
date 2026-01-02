import { createContext, useContext, useEffect, useState } from "react";

const HotspotContext = createContext();

export function HotspotProvider({ children }) {
  const [hotspots, setHotspots] = useState(() => {
    const saved = localStorage.getItem("hotspots");
    return saved ? JSON.parse(saved) : [];
  });

  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    localStorage.setItem("hotspots", JSON.stringify(hotspots));
  }, [hotspots]);

  const addHotspot = (hotspot) => {
    setHotspots((prev) => [...prev, hotspot]);
    setNotifications((prev) => [
      { id: Date.now(), text: "🚨 New hotspot reported" },
      ...prev,
    ]);
  };

  const updateHotspot = (id, updates) => {
    setHotspots((prev) =>
      prev.map((h) => (h.id === id ? { ...h, ...updates } : h))
    );
  };

  const deleteHotspot = (id) => {
    setHotspots((prev) => prev.filter((h) => h.id !== id));
  };

  return (
    <HotspotContext.Provider
      value={{
        hotspots,
        notifications,
        addHotspot,
        updateHotspot,
        deleteHotspot,
      }}
    >
      {children}
    </HotspotContext.Provider>
  );
}

export function useHotspots() {
  return useContext(HotspotContext);
}
