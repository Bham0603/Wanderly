import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { motionPreference } from "./motion";
import { enableWheelPan } from "./mapWheel";

export default function StateMap({ pins, active, choosePin }) {
  const container = useRef(null);
  const mapRef = useRef(null);
  const select = useRef(choosePin);

  useEffect(() => {
    select.current = choosePin;
  }, [choosePin]);

  useEffect(() => {
    const map = L.map(container.current, {
      scrollWheelZoom: true,
      touchZoom: true,
      zoomAnimation: !motionPreference().matches,
      maxZoom: 19,
    });
    mapRef.current = map;
    const removeWheelPan = enableWheelPan(map);
    map.attributionControl.setPrefix(false);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      removeWheelPan();
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const points = pins.map(({ stop }) => L.latLng(stop.lat, stop.lng));
    const markers = L.layerGroup().addTo(map);
    const animate = !motionPreference().matches;
    const padding = { paddingTopLeft: [62, 38], paddingBottomRight: [38, 48] };
    map.stop();
    if (active != null) {
      map.setView(points[active], Math.max(15, map.getZoom() || 0), {
        animate,
      });
    } else if (points.length) {
      map.fitBounds(points, { ...padding, maxZoom: 15, animate: false });
    }

    function drawPins() {
      markers.clearLayers();
      const groups = [];
      points.forEach((point, index) => {
        const pixel = map.latLngToLayerPoint(point);
        const group = groups.find((g) => g.pixel.distanceTo(pixel) < 46);
        if (group && map.getZoom() < map.getMaxZoom())
          group.indices.push(index);
        else groups.push({ pixel, indices: [index] });
      });
      for (const { indices } of groups) {
        const index = indices.includes(active) ? active : indices[0];
        const cluster = indices.length > 1 && index !== active;
        const title = cluster
          ? "Zoom into " + indices.length + " places"
          : pins[index].stop.name;
        const marker = L.marker(points[index], {
          title,
          icon: L.divIcon({
            className: cluster ? "statePin pinCount" : "statePin",
            iconSize: [44, 44],
            html: "<span>" + (cluster ? indices.length : index + 1) + "</span>",
          }),
          riseOnHover: true,
        })
          .on("click", () => {
            if (!cluster) return select.current(index);
            const bounds = L.latLngBounds(indices.map((i) => points[i]));
            const zoom = Math.max(
              map.getZoom() + 1,
              map.getBoundsZoom(bounds, false, [100, 100]),
            );
            map.setView(bounds.getCenter(), Math.min(zoom, map.getMaxZoom()), {
              animate,
            });
          })
          .addTo(markers);
        marker.getElement().setAttribute("aria-label", title);
        if (!cluster)
          marker
            .getElement()
            .setAttribute("aria-pressed", String(index === active));
      }
    }
    drawPins();
    map.on("zoomend", drawPins);
    return () => {
      map.off("zoomend", drawPins);
      markers.remove();
    };
  }, [pins, active]);

  return (
    <div
      className="stateMap"
      ref={container}
      aria-label="Map of highlights"
      data-native-scroll
    />
  );
}
