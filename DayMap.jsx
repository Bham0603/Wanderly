import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { enableWheelPan } from "./mapWheel";

export default function DayMap({ destination, locations, ids }) {
  const container = useRef(null);
  useEffect(() => {
    const stops = ids.split(",").map((id) => locations[Number(id)]);
    const map = L.map(container.current, {
      scrollWheelZoom: true,
      touchZoom: true,
      attributionControl: true,
    });
    const removeWheelPan = enableWheelPan(map);
    map.attributionControl.setPrefix(false);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    const points = stops.map((s) => [s.lat, s.lng]);
    L.polyline(points, { color: "#125d59", weight: 3, dashArray: "6 7" }).addTo(
      map,
    );
    stops.forEach((stop, i) => {
      const icon = L.divIcon({
        className: "dailyPin",
        iconSize: [29, 29],
        html: String(i + 1),
      });
      L.marker(points[i], { icon, title: stop.name })
        .bindPopup(stop.name)
        .addTo(map);
    });
    const fit = () => {
      map.invalidateSize();
      map.fitBounds(points, { padding: [32, 32], maxZoom: 15, animate: false });
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      removeWheelPan();
      map.remove();
    };
  }, [locations, ids]);
  return (
    <div
      className="dailyMap"
      ref={container}
      aria-label={destination + " day route map"}
      data-native-scroll
    />
  );
}
