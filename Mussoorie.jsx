import { motionPreference } from "./motion";
import { enableWheelPan } from "./mapWheel";
import React, { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Plus,
  Check,
  ArrowRight,
  Clock3,
  Ticket,
  Route,
  MapPin,
  ExternalLink,
  LocateFixed,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { stops } from "./stopData";
import { route, duration, clock } from "./routing";
import "./mussoorie.css";

const presets = {
  "Town & Landour": [0, 5, 12, 6, 2, 10],
  "Western hills": [7, 4, 8],
  "Dhanaulti day trip": [13, 14],
};
const position = (i) => [stops[i].lat, stops[i].lng];
const link = (id) =>
  "https://www.google.com/maps/search/?api=1&query=" + position(id).join(",");
const colours = {
  Treks: "#267244",
  Views: "#216b9a",
  Visit: "#0c7366",
  Nearby: "#745696",
  Food: "#ad5328",
};
function RoadMap({ visible, trip, showRoute, start, focus, onPick, fit }) {
  const container = useRef(),
    instance = useRef();
  useEffect(() => {
    const map = L.map(container.current, {
      scrollWheelZoom: true,
      touchZoom: true,
      zoomControl: false,
      attributionControl: true,
    }).setView(position(0), 13);
    instance.current = map;
    const removeWheelPan = enableWheelPan(map);
    L.control.zoom({ position: "bottomleft" }).addTo(map);
    map.attributionControl.setPrefix(false);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
      map.refit?.();
    });
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      removeWheelPan();
      map.remove();
    };
  }, []);
  useEffect(() => {
    const map = instance.current,
      layer = L.layerGroup().addTo(map);
    const ids = showRoute
      ? [...new Set([start, ...trip.order])]
      : visible.map((s) => s.id);
    if (showRoute)
      trip.steps.forEach(({ road }) => {
        if (!road.points.length) return;
        L.polyline(road.points, {
          color: "#fff",
          weight: 8,
          opacity: 0.95,
        }).addTo(layer);
        L.polyline(road.points, { color: "#235b45", weight: 5 }).addTo(layer);
      });
    ids.forEach((id) => {
      const s = stops[id],
        index = trip.order.indexOf(id),
        active = focus === id;
      const color =
        index >= 0 ? "#173f30" : showRoute ? "#152e34" : colours[s.tag];
      const icon = L.divIcon({
        className: "pin" + (active ? " hot" : ""),
        iconSize: [30, 30],
        iconAnchor: [15, 29],
        html:
          '<span style="background:' +
          color +
          '"><b>' +
          (showRoute && index >= 0 ? index + 1 : showRoute ? "S" : id + 1) +
          "</b></span>",
      });
      L.marker(position(id), {
        icon,
        title: s.name,
        alt: s.name,
        zIndexOffset: active ? 1500 : index >= 0 ? 600 : 0,
      })
        .bindTooltip(s.name, { direction: "top", offset: [0, -25] })
        .on("click", () => onPick(id))
        .addTo(layer);
    });
    return () => layer.remove();
  }, [visible, trip, focus, showRoute, start]);
  useEffect(() => {
    const map = instance.current;
    map.refit = () => {
      map.stop();
      if (focus != null) {
        if (motionPreference().matches)
          map.setView(position(focus), 15, { animate: false });
        else map.flyTo(position(focus), 15, { duration: 0.42 });
        return;
      }
      const points = showRoute
        ? [
            position(start),
            ...trip.steps.flatMap((t) => [position(t.id), ...t.road.points]),
          ]
        : visible
            .filter(
              (s) => fit || visible.length < 16 || ![13, 14].includes(s.id),
            )
            .map((s) => position(s.id));
      if (points.length)
        map.fitBounds(points, {
          padding: [34, 42],
          maxZoom: 15,
          animate: false,
        });
    };
    map.refit();
  }, [showRoute, visible, focus, fit, showRoute ? trip : null, start]);
  return (
    <div
      ref={container}
      className="roadmap"
      aria-label="Mussoorie attraction map"
      data-native-scroll
    />
  );
}
export default function Mussoorie({
  rows,
  plan,
  place,
  heart,
  story,
  day,
  back,
  initial = [],
  settings,
}) {
  const [filter, setFilter] = useState("All"),
    [ids, setIds] = useState(() =>
      stops.filter((s) => initial.includes(s.name)).map((s) => s.id),
    ),
    [show, setShow] = useState(Boolean(day && ids.length)),
    [start, setStart] = useState(settings?.start ?? 0),
    [hour, setHour] = useState(settings?.hour ?? 9),
    [focus, setFocus] = useState(null),
    [fit, reset] = useState(0);
  const list = useRef();
  const [expanded, expand] = useState(false);
  const visible = useMemo(
    () => stops.filter((s) => filter === "All" || s.tag === filter),
    [filter],
  );
  const trip = useMemo(() => route(ids, start, hour), [ids, start, hour]);
  const chosen = trip.order.map((i) => stops[i].name);
  const dishes = rows.filter(
    ([tag, name]) => tag === "Food" && !stops.some((s) => s.name === name),
  );
  const [foods, addFood] = useState([]);
  function toggle(id) {
    const next = ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id];
    setIds(next);
    setFocus(null);
    if (!next.length) setShow(false);
    if (start === id) setStart(0);
  }
  function change(tab) {
    setShow(tab);
    setFocus(null);
    list.current.scrollTop = 0;
    reset(0);
  }
  function preset(values) {
    setIds(values);
    setStart(0);
    setHour(9);
    change(true);
  }
  function pick(i) {
    expand(false);
    setFocus(i);
    const el = list.current.querySelector('[data-stop="' + i + '"]');
    if (el)
      list.current.scrollTo({
        top: el.offsetTop - 5,
        behavior: motionPreference().matches
          ? "instant"
          : "smooth",
      });
  }
  const highlighted = show ? trip.steps.map((s) => stops[s.id]) : visible;
  return (
    <div className="mus">
      <div className="mushead">
        <h2>Mussoorie</h2>
        <span>{day ? "Day " + day : "Uttarakhand · 16 stops"}</span>
        {heart}
        {story && (
          <button className="openstory" onClick={story}>
            View story
          </button>
        )}
        {back && (
          <button className="backtrip" onClick={back}>
            Back to trip
          </button>
        )}
      </div>
      <div className={"musbody" + (expanded ? " mapopen" : "")}>
        <div className="canvas">
          <RoadMap
            visible={visible}
            trip={trip}
            showRoute={show}
            start={start}
            focus={focus}
            onPick={pick}
            fit={fit}
          />
          {!fit && !show && filter === "All" && focus === null && (
            <button className="east" onClick={() => reset(1)}>
              Show all 16 stops ↗
            </button>
          )}
          <button
            className="fit"
            aria-label="Fit map"
            onClick={() => {
              setFocus(null);
              reset(fit ? 0 : 1);
            }}
          >
            <LocateFixed />
          </button>
          <button
            className="maptoggle"
            aria-label={expanded ? "Collapse map" : "Expand map"}
            aria-expanded={expanded}
            onClick={() => expand(!expanded)}
          >
            {expanded ? <Minimize2 /> : <Maximize2 />}
          </button>
          {focus !== null && (
            <button className="pinlabel" onClick={() => setFocus(null)}>
              {stops[focus].name} ×
            </button>
          )}
        </div>
        <div className="sidebar">
          <div className="modes">
            <button
              aria-pressed={!show}
              className={!show ? "on" : ""}
              onClick={() => change(false)}
            >
              <MapPin />
              Places
            </button>
            <button
              aria-pressed={show}
              className={show ? "on" : ""}
              onClick={() => change(true)}
            >
              <Route />
              Best route {ids.length > 0 && "· " + ids.length}
            </button>
          </div>
          {!show ? (
            <div className="chips">
              {["All", "Visit", "Views", "Treks", "Nearby", "Food"].map((f) => (
                <button
                  key={f}
                  aria-pressed={filter === f}
                  className={filter === f ? "on" : ""}
                  onClick={() => {
                    setFilter(f);
                    change(false);
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          ) : (
            <div className="routeSettings">
              <label>
                Start at
                <select
                  value={start}
                  onChange={(e) => {
                    setStart(+e.target.value);
                    setFocus(null);
                  }}
                >
                  {stops.map((s) => (
                    <option value={s.id} key={s.id}>
                      {s.id ? s.name : "Library Chowk · Mall Road"}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Leave at
                <select value={hour} onChange={(e) => setHour(+e.target.value)}>
                  {Array.from({ length: 13 }, (_, i) => (
                    <option value={6 + i} key={i}>
                      {clock((6 + i) * 60)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
          <div className="stoplist" ref={list} key={show ? "route" : filter}>
            {!ids.length && (
              <div className="suggest">
                <b>Try a day route</b>
                <div>
                  {Object.entries(presets).map(([name, values]) => (
                    <button key={name} onClick={() => preset(values)}>
                      {name} <ArrowRight />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {show && ids.length > 0 && (
              <div className="summary">
                <div className="row">
                  <b>
                    {trip.km.toFixed(1)} km · {duration(trip.drive)} travel
                  </b>
                  <button
                    onClick={() => {
                      setIds([]);
                      setStart(0);
                      change(false);
                    }}
                  >
                    Clear
                  </button>
                </div>
                {duration(trip.total)} with visits · Finish {clock(trip.end)}
                <small>
                  Suggested one-way order from{" "}
                  {start ? stops[start].name : "Library Chowk"}. Minimises
                  finish time using listed hours and estimated visit lengths. No
                  live traffic or return leg.
                </small>
                {(trip.total > 540 ||
                  trip.end > 1140 ||
                  trip.steps.some((s) => s.late)) && (
                  <strong>
                    Long day or limited hours. Split these stops across days or
                    start earlier.
                  </strong>
                )}
              </div>
            )}
            {highlighted.map((s, i) => {
              const added = ids.includes(s.id),
                step = show && trip.steps[i];
              return (
                <React.Fragment key={s.id}>
                  {step && step.road.time > 0 && (
                    <a
                      className="transfer"
                      target="_blank"
                      rel="noreferrer"
                      href={
                        "https://www.google.com/maps/dir/?api=1&origin=" +
                        position(step.from).join(",") +
                        "&destination=" +
                        position(s.id).join(",") +
                        "&travelmode=driving"
                      }
                    >
                      <Route /> {duration(step.road.time)} drive ·{" "}
                      {step.road.km.toFixed(1)} km <ExternalLink />
                    </a>
                  )}
                  <div
                    data-stop={s.id}
                    className={
                      "stop placeinfo " + (focus === s.id ? "picked" : "")
                    }
                  >
                    <div className="row">
                      <button
                        className="selectplace"
                        onClick={() => pick(s.id)}
                      >
                        <b
                          style={{
                            background: added ? "#173f30" : colours[s.tag],
                          }}
                        >
                          {show ? i + 1 : s.id + 1}
                        </b>
                        <span>
                          <small>
                            {step
                              ? clock(step.visit) +
                                " – " +
                                clock(step.end) +
                                " · "
                              : ""}
                            {s.tag} · {duration(s.stay)}
                          </small>
                          {s.name}
                        </span>
                      </button>
                      <button
                        className="pickstop"
                        aria-label={(added ? "Remove " : "Add ") + s.name}
                        aria-pressed={added}
                        onClick={() => toggle(s.id)}
                      >
                        {added ? <Check /> : <Plus />}
                      </button>
                    </div>
                    {step && step.wait > 0 && (
                      <strong>Wait {duration(step.wait)} for opening</strong>
                    )}
                    {step?.late && <strong>Outside suggested hours</strong>}
                    <div className="facts">
                      <span>
                        <Ticket />
                        {s.fee}
                      </span>
                      <span>
                        <Clock3 />
                        {s.hours}
                      </span>
                    </div>
                    <p>{s.note}</p>
                    <a href={link(s.id)} target="_blank" rel="noreferrer">
                      Map pin ↗
                    </a>
                    <a href={s.source} target="_blank" rel="noreferrer">
                      Visitor info ↗
                    </a>
                  </div>
                </React.Fragment>
              );
            })}
            {!day &&
              !show &&
              (filter === "Food" || filter === "All") &&
              dishes.map(([, name, note]) => (
                <div key={name} className="stop placeinfo">
                  <div className="row">
                    <b>{name}</b>
                    <button
                      aria-label={
                        (foods.includes(name) ? "Remove " : "Add ") + name
                      }
                      aria-pressed={foods.includes(name)}
                      onClick={() =>
                        addFood(
                          foods.includes(name)
                            ? foods.filter((n) => n !== name)
                            : [...foods, name],
                        )
                      }
                    >
                      {foods.includes(name) ? <Check /> : <Plus />}
                    </button>
                  </div>
                  <p>{note} Add as a food idea without a fixed location.</p>
                </div>
              ))}
            <small className="fineprint">
              Hours and entry prices are indicative. Check locally for closures,
              parking and ride fees. Pins show approximate access points.
              Driving estimates use{" "}
              <a
                href="https://project-osrm.org/"
                target="_blank"
                rel="noreferrer"
              >
                OSRM
              </a>{" "}
              and{" "}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
              >
                © OpenStreetMap contributors
              </a>{" "}
              with a hill-road allowance. Check vehicle restrictions and walk
              the final approach where needed.
            </small>
          </div>
          <div className="musfoot">
            {ids.length > 0 && !show && (
              <button className="review" onClick={() => change(true)}>
                Review route · {duration(trip.drive)} travel <ArrowRight />
              </button>
            )}
            <button
              className="primary"
              onClick={() =>
                plan(place, [...chosen, ...foods], { start, hour })
              }
            >
              {day
                ? "Save day " + day
                : chosen.length + foods.length
                  ? "Plan with " +
                    (chosen.length + foods.length) +
                    " stop" +
                    (chosen.length + foods.length === 1 ? "" : "s")
                  : "Plan a trip to Mussoorie"}
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
