import React, { useState } from "react";
import shapes from "./regions.json";
import { towns, sites } from "./local.json";
import { places } from "./places";
import { extras, notes } from "./guides";
import {
  Check,
  Plus,
  ExternalLink,
  Search,
  ArrowRight,
  MapPin,
} from "lucide-react";
import "./discovery.css";

const aliases = {
  massorie: "mussoorie",
  massoorie: "mussoorie",
  musorie: "mussoorie",
  musoorie: "mussoorie",
  mussorie: "mussoorie",
  masoori: "mussoorie",
  bangalore: "bengaluru",
  vizag: "visakhapatnam",
  pondicherry: "puducherry",
  "port blair": "sri vijaya puram",
  mysore: "mysuru",
  dharamshala: "dharamsala",
  bombay: "mumbai",
  calcutta: "kolkata",
  banaras: "varanasi",
};
export function clean(q) {
  let s = q.trim().toLowerCase();
  return Object.hasOwn(aliases, s) ? aliases[s] : s;
}
const regions = Object.keys(shapes);
const maps = (q) =>
  "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
export function entries(p) {
  if (p.local) return p.points;
  return [
    ...p.activities.map((a, i) => [
      p.name === "Mussoorie" && i === 4
        ? "Views"
        : ["Visit", "Nearby", "Food", "Views", "Visit"][i],
      a,
      p.name === "Mussoorie" ? notes[i] : "",
    ]),
    ...(extras[p.name] || []),
  ];
}
export const match = (p, q) =>
  [p.name, p.state, p.tags, ...entries(p).flatMap(([tag, a]) => [tag, a])]
    .join(" ")
    .toLowerCase()
    .includes(clean(q));
export function nearby(q) {
  const s = clean(q);
  if (s.length < 2) return [];
  const list = [];
  for (const [name, state, x, y] of towns) {
    if (
      name.toLowerCase().startsWith(s) &&
      !places.some((p) => p.name === name && p.state === state) &&
      !list.some((p) => p.name === name && p.state === state)
    )
      list.push({ name, state, x, y });
  }
  return list
    .sort(
      (a, b) =>
        Number(b.name.toLowerCase() === s) - Number(a.name.toLowerCase() === s),
    )
    .slice(0, 8);
}
export function localGuide({ name, state, x, y }) {
  const points = sites
    .map(([n, kind, lat, lng]) => ({
      n,
      kind,
      lat,
      lng,
      d: 111.2 * Math.hypot(x - lat, (y - lng) * Math.cos((x * Math.PI) / 180)),
    }))
    .filter((p) => p.d <= 50)
    .sort((a, b) => a.d - b.d)
    .slice(0, 15)
    .map(({ n, kind, d, lat, lng }) => [
      ["Peak", "Valley", "Lake", "Waterfall", "Mountain", "Beach"].includes(
        kind,
      )
        ? "Views"
        : "Nearby",
      n,
      kind + " · " + d.toFixed(1) + " km",
      lat + "," + lng,
    ]);
  return {
    name,
    state,
    local: true,
    id: "local",
    points,
    activities: points.map((p) => p[1]),
    image: places.find((p) => p.state === state)?.image || "/9.webp",
  };
}
export function More({ name }) {
  return (
    <div className="more">
      <small>Look around {name} on Google Maps</small>
      {[
        "Tourist attractions",
        "Trekking trails",
        "Viewpoints",
        "Local food",
      ].map((label) => (
        <a
          key={label}
          target="_blank"
          rel="noreferrer"
          href={maps(label + " near " + name + ", India")}
        >
          {label}
          <ExternalLink />
        </a>
      ))}
    </div>
  );
}
export function Guide({ place: p, plan, story }) {
  const [filter, set] = useState("All"),
    [chosen, choose] = useState([]);
  const rows = entries(p);
  return (
    <div className="guide">
      <div
        className="guidehero"
        style={{
          backgroundImage:
            "linear-gradient(0deg,#06160ed9,transparent 90%),url(" +
            p.image +
            ")",
        }}
      >
        <h2>{p.name}</h2>
        <p>
          {p.state} ·{" "}
          {p.local
            ? "Approximate straight-line distances from the centre"
            : "Best time to visit " + p.season}
        </p>
      </div>
      {story && (
        <button className="openstory" onClick={story}>
          View {p.name} story <ArrowRight />
        </button>
      )}
      {p.local && !rows.length && (
        <p>
          No indexed landmarks within 50 km. Explore the area on Google Maps
          below.
        </p>
      )}
      {!!rows.length && (
        <div className="ideas">
          {["All", ...new Set(rows.map((r) => r[0]))].map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              className={filter === f ? "primary" : ""}
              onClick={() => set(f)}
            >
              {f}
            </button>
          ))}
        </div>
      )}
      {rows
        .filter((r) => filter === "All" || r[0] === filter)
        .map(([tag, a, note, coords], index) => {
          const added = chosen.includes(a);
          return (
            <div key={filter + a + index} className="line stop">
              <a
                href={maps(coords || a + " " + p.name + " India")}
                target="_blank"
                rel="noreferrer"
              >
                <small>{tag}</small>
                {a} <ExternalLink />
                {note && <span>{note}</span>}
              </a>
              <button
                aria-label={(added ? "Remove " : "Add ") + a}
                aria-pressed={added}
                onClick={() =>
                  choose(added ? chosen.filter((s) => s !== a) : [...chosen, a])
                }
              >
                {added ? <Check /> : <Plus />}
              </button>
            </div>
          );
        })}
      <More name={p.name + ", " + p.state} />
      {p.local && (
        <small>
          Nearby features from <a href="https://www.geonames.org/">GeoNames</a>{" "}
          · CC BY 4.0. Check access before visiting.
        </small>
      )}
      <div className="sticky">
        <button className="primary wide" onClick={() => plan(p, chosen)}>
          {chosen.length
            ? "Plan with " +
              chosen.length +
              " stop" +
              (chosen.length === 1 ? "" : "s")
            : "Plan a trip to " + p.name}
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}

export function Atlas({ details, embedded = false, initialPlace }) {
  const Area = embedded ? "section" : "main";
  const [region, select] = useState(initialPlace?.state || "Uttarakhand"),
    [q, type] = useState(""),
    [hover, label] = useState("");
  const group = places
    .filter((p) => p.state === region)
    .sort(
      (a, b) => Number(b.name === "Mussoorie") - Number(a.name === "Mussoorie"),
    );
  const [id, pick] = useState(initialPlace?.id ?? 10),
    p = group.find((p) => p.id === id) || group[0];
  function change(state) {
    label("");
    select(state);
    pick(state === "Uttarakhand" ? 10 : null);
    type("");
  }
  const others = towns
    .filter(
      ([name, state]) =>
        state === region && !group.some((g) => g.name === name),
    )
    .sort((a, b) => a[0].localeCompare(b[0]));
  const found = places.filter((p) => match(p, q)).slice(0, 5),
    local = nearby(q);
  function visit(item) {
    change(item.state);
    pick(item.id);
    details(item);
  }
  return (
    <Area className="atlas wrap">
      <div className="row">
        <h2>Explore India by state</h2>
        <form
          className="finder"
          onSubmit={(e) => {
            e.preventDefault();
            const r = regions.find((n) => n.toLowerCase() === clean(q));
            const exact = found.find((p) => p.name.toLowerCase() === clean(q));
            if (r) change(r);
            else if (exact) visit(exact);
            else if (local.length && local[0].name.toLowerCase() === clean(q))
              visit(localGuide(local[0]));
            else if (found.length) visit(found[0]);
            else if (local.length) visit(localGuide(local[0]));
          }}
        >
          <button aria-label="Find">
            <Search />
          </button>
          <input
            placeholder="Search states, towns or sights"
            value={q}
            onChange={(e) => type(e.target.value)}
            type="search"
          />
          {q && (
            <div className="popover where">
              {regions
                .filter((n) => n.toLowerCase().startsWith(clean(q)))
                .map((n) => (
                  <button type="button" key={n} onClick={() => change(n)}>
                    {n}
                    <small>Region</small>
                  </button>
                ))}
              {found.map((g) => (
                <button type="button" key={g.id} onClick={() => visit(g)}>
                  {g.name}
                  <small>{g.state}</small>
                </button>
              ))}
              {local.map((g) => (
                <button
                  type="button"
                  key={g.name + g.state}
                  onClick={() => visit(localGuide(g))}
                >
                  {g.name}
                  <small>{g.state}</small>
                </button>
              ))}
              {!found.length && !local.length && <More name={q} />}
            </div>
          )}
        </form>
      </div>
      <div className="split">
        <div className="mapbox">
          <select
            aria-label="State or union territory"
            value={region}
            onChange={(e) => change(e.target.value)}
          >
            {regions.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <svg
            className="india"
            viewBox="0 0 630 630"
            aria-label="India states and union territories"
          >
            {regions.map((n) => (
              <path
                d={shapes[n]}
                role="button"
                tabIndex={0}
                key={n}
                aria-label={n}
                aria-pressed={n === region}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") label(n);
                }}
                onPointerLeave={() => label("")}
                onClick={() => change(n)}
                onKeyDown={(e) => {
                  if (["Enter", " "].includes(e.key)) {
                    e.preventDefault();
                    change(n);
                  }
                }}
              >
                <title>{n}</title>
              </path>
            ))}
          </svg>
          <b>
            <MapPin />
            {hover || region}
          </b>
        </div>
        <section className="feature">
          <div className="photo" key={p.id}>
            <img src={p.image} alt="" />
            <h2>{region}</h2>
          </div>
          <div className="inside">
            <div className="ideas">
              {group.map((g) => (
                <button
                  aria-pressed={g.id === p.id}
                  className={g.id === p.id ? "primary" : ""}
                  key={g.id}
                  onClick={() => pick(g.id)}
                >
                  {g.name}
                </button>
              ))}
            </div>
            {entries(p)
              .slice(0, 5)
              .map(([tag, a]) => (
                <a
                  className="line"
                  key={p.id + a}
                  target="_blank"
                  rel="noreferrer"
                  href={maps(a + " " + p.name + " India")}
                >
                  <small>{tag}</small>
                  {a}
                  <ExternalLink />
                </a>
              ))}
            <button className="primary wide" onClick={() => details(p)}>
              Explore {p.name}
              <ArrowRight />
            </button>
            {others.length > 0 && (
              <select
                className="towns"
                aria-label="Other places in this region"
                value=""
                onChange={(e) => {
                  const [name, state, x, y] = others[e.target.value];
                  details(localGuide({ name, state, x, y }));
                }}
              >
                <option value="" disabled>
                  Explore other places in {region}
                </option>
                {others.map(([name], i) => (
                  <option value={i} key={i}>
                    {name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </section>
      </div>
      <small>
        Map adapted from{" "}
        <a href="https://github.com/udit-001/india-maps-data">India Maps</a> ·
        Towns and landmarks from{" "}
        <a href="https://www.geonames.org/">GeoNames</a> (
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>) ·
        Illustrative imagery
      </small>
    </Area>
  );
}
