import React, { useEffect, useMemo, useRef, useState } from "react";
import PinVisit from "./PinVisit";
import dynamic from "next/dynamic";
import { wheelPixels } from "./mapWheel";
import { filters, highlights } from "./highlights";
import { gems } from "./hiddenGems";
import adventureSpots from "./adventureSpots.json";
import abandonedSites from "./abandonedSites.json";
import stateGems from "./stateGems.json";
import pinPhotos from "./pinPhotos.json";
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

const aliases = {
  spiti: "spiti valley",
  deoriatal: "deoria tal",
  chikmagalur: "chikkamagaluru",
  chikmagaluru: "chikkamagaluru",
  cherrapunjee: "cherrapunji",
  sohra: "cherrapunji",
  nongriat: "double decker living root bridge",
  nohsngithiang: "seven sisters falls",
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
  gurgaon: "gurugram",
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
  [
    p.name,
    p.state,
    p.tags,
    ...entries(p).flatMap(([tag, a]) => [tag, a]),
    ...gemCards.filter((card) => card.place === p).map((card) => card.name),
  ]
    .join(" ")
    .toLowerCase()
    .includes(clean(q));
export function nearby(q, catalog = stateGems) {
  const s = clean(q);
  if (s.length < 2) return [];
  const list = catalog
    .filter(({ name, area }) =>
      [name, area].some((value) => value?.toLowerCase().includes(s)),
    )
    .map((gem) => ({ ...gem, x: gem.lat, y: gem.lng }));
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
export function localGuide({ name, state, x, y, season, kind }) {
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
  const key = state + "|" + name;
  if (season) points.unshift(["Visit", name, season, x + "," + y]);
  return {
    name,
    state,
    season,
    kind,
    local: true,
    id: "local",
    points,
    activities: points.map((p) => p[1]),
    image:
      pinPhotos[key]?.[0] ||
      places.find((p) => p.state === state)?.image ||
      "/9.webp",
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
          "--guide-photo": "url(" + p.image + ")",
        }}
      >
        <h2 id="guide-title">{p.name}</h2>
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

const StateMap = dynamic(() => import("./StateMap"), { ssr: false });

const mapCatalog = [...stateGems, ...abandonedSites];
const ncrStates = ["Delhi", "Haryana", "Uttar Pradesh"];
const abandonedPins = abandonedSites.map((site) => ({
  key: site.state + "|" + site.name,
  place: site,
  area: site.area,
  stop: { name: site.name, lat: site.lat, lng: site.lng },
}));
const regionalCards = mapCatalog.map((site) => ({
  key: site.state + "|" + site.name,
  name: site.name,
  kind: site.kind,
  place: site,
}));
const gemCards = Object.entries(gems)
  .map(([key, kind]) => {
    const [city, name] = key.split("|");
    return { key, name, kind, place: places.find((p) => p.name === city) };
  })
  .concat(regionalCards.filter(({ place }) => !place.status));

const adventureCards = Object.entries(adventureSpots).map(([key, { kind }]) => {
  const indexed = regionalCards.find((card) => card.key === key);
  if (indexed) return { ...indexed, kind };
  const [city, name] = key.split("|");
  return { key, kind, name, place: places.find((place) => place.name === city) };
});

function pinsFor(group) {
  const pins = highlights(group);
  for (const { place: site, key } of regionalCards) {
    if (site.status || site.state !== group[0]?.state) continue;
    const { name, lat, lng, area, kind } = site;
    const tags = ["Hidden gems", "Tourist places"];
    if (["Lakes", "Waterfalls", "Viewpoints", "Nature"].includes(kind))
      tags.push("Viewpoints");
    if (kind === "Treks" || name === "Prashar Lake" || name === "Karla Caves")
      tags.push("Trek points");
    const existing = pins.find(
      (pin) =>
        site.existingPin ===
        (pin.landmark ? "" : pin.place.name) + "|" + pin.stop.name,
    );
    if (existing) {
      existing.key = key;
      existing.title = name;
      existing.season = site.season;
      existing.stop = { ...existing.stop, lat, lng };
      existing.tags = [...new Set([...existing.tags, ...tags])];
      existing.mapSource = site.mapSource;
      if (site.mapSource) existing.area = area;
      continue;
    }
    pins.push({
      key,
      place: localGuide({ ...site, x: lat, y: lng }),
      area,
      stop: { name, lat, lng },
      tags,
      note: site.note,
      accessSource: site.accessSource,
      mapSource: site.mapSource,
    });
  }
  return pins.map((pin) => {
    const adventure = adventureSpots[pin.key ?? `${pin.place.name}|${pin.stop.name}`];
    if (!adventure) return pin;
    const tags = [...pin.tags, "Adventure"];
    if (adventure.kind === "Ruins") tags.push("Historic ruins");
    return { ...pin, adventure, tags };
  });
}

function AbandonedSiteDetails({ site }) {
  return (
    <>
      {site.photo && (
        <figure className="visitPhoto">
          <img src={site.photo.url} alt={`Archival photograph of ${site.name}`} />
          <figcaption className="sourceNote">
            <details>
              <summary>Archival photo credits</summary>
              <a href={site.photo.source}>{site.photo.credit}</a> ·{" "}
              <a href={site.photo.license}>CC BY-SA 4.0</a>
            </details>
          </figcaption>
        </figure>
      )}
      <h3>{site.name}</h3>
      <div>{site.area}</div>
      <div className="adventureAccess">
        <strong>{site.status}</strong>
        <p>{site.description}</p>
        <p>Public access to the closed or unfinished premises is unavailable.</p>
        <a href={site.source} target="_blank" rel="noreferrer">Status source ↗</a>
        {" · "}
        <a href={site.mapSource} target="_blank" rel="noreferrer">Map source ↗</a>
      </div>
    </>
  );
}

function DiscoveryShelf({ title, options, open }) {
  const [kind, setKind] = useState("All");
  const [state, setState] = useState("");
  const [expanded, setExpanded] = useState(false);
  const regional = options.filter(
    (card) => !state || card.place.state === state,
  );
  const cards = regional.filter((card) => kind === "All" || card.kind === kind);
  return (
    <section className="gemShelf" aria-label={title}>
      <div className="row">
        <h2>{title}</h2>
        {cards.length > 4 && (
          <button
            className="link"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
          >
            {expanded ? "Show fewer" : "View all " + cards.length}{" "}
            <ArrowRight />
          </button>
        )}
      </div>
      <div className="mapFilters" role="group" aria-label={`Browse ${title.toLowerCase()}`}>
        <select
          aria-label={`${title} by state`}
          value={state}
          onChange={(e) => {
            setState(e.target.value);
            setKind("All");
            setExpanded(false);
          }}
        >
          <option value="">All states and union territories</option>
          {regions
            .filter((region) => options.some((card) => card.place.state === region))
            .map((state) => (
              <option key={state}>{state}</option>
            ))}
        </select>
        {["All", ...new Set(regional.map((card) => card.kind))].map((label) => (
          <button
            key={label}
            aria-label={`${label} · ${title}`}
            aria-pressed={kind === label}
            onClick={() => {
              setKind(label);
              setExpanded(false);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="gemGrid">
        {cards.slice(0, expanded ? undefined : 4).map((card) => (
          <button className="gemCard" key={card.key} onClick={() => open(card)}>
            {pinPhotos[card.key] && (
              <img loading="lazy" src={pinPhotos[card.key][0]} alt="" />
            )}
            <ArrowRight aria-hidden="true" />
            <span>
              <small>{card.place.state}{title === "Adventure" && ` · ${card.kind}`}</small>
              <strong>{card.name}</strong>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

const atlasSize = 630;

function useAtlasZoom(svg, focused) {
  useEffect(() => {
    if (focused) return;
    const map = svg.current;
    const view = map.viewBox.baseVal;
    let pinch;

    function point(clientX, clientY) {
      const rect = map.getBoundingClientRect();
      return {
        x: (clientX - rect.left) / rect.width,
        y: (clientY - rect.top) / rect.height,
      };
    }

    function show(anchor, center, width) {
      const size = Math.max(atlasSize / 6, Math.min(atlasSize, width));
      const limit = atlasSize - size;
      const x = Math.max(0, Math.min(limit, anchor.x - center.x * size));
      const y = Math.max(0, Math.min(limit, anchor.y - center.y * size));
      map.setAttribute("viewBox", `${x} ${y} ${size} ${size}`);
    }

    function anchorAt(center) {
      return {
        x: view.x + center.x * view.width,
        y: view.y + center.y * view.height,
      };
    }

    function onWheel(event) {
      const [dx, dy] = wheelPixels(event, map);
      if (!event.ctrlKey) {
        if (view.width >= atlasSize) return;
        event.preventDefault();
        const rect = map.getBoundingClientRect();
        show(
          anchorAt({ x: dx / rect.width, y: dy / rect.height }),
          { x: 0, y: 0 },
          view.width,
        );
        return;
      }
      event.preventDefault();
      const center = point(event.clientX, event.clientY);
      show(anchorAt(center), center, view.width * Math.exp(dy * 0.004));
    }

    function onTouch(event) {
      if (event.touches.length !== 2) {
        pinch = null;
        return;
      }
      event.preventDefault();
      const [a, b] = event.touches;
      const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (!distance) return;
      const center = point(
        (a.clientX + b.clientX) / 2,
        (a.clientY + b.clientY) / 2,
      );
      pinch ??= { distance, anchor: anchorAt(center), width: view.width };
      show(pinch.anchor, center, (pinch.width * pinch.distance) / distance);
    }

    map.addEventListener("wheel", onWheel, { passive: false });
    const touchEvents = ["touchstart", "touchmove", "touchend", "touchcancel"];
    for (const event of touchEvents)
      map.addEventListener(event, onTouch, { passive: false });
    return () => {
      map.removeEventListener("wheel", onWheel);
      for (const event of touchEvents) map.removeEventListener(event, onTouch);
      map.setAttribute("viewBox", `0 0 ${atlasSize} ${atlasSize}`);
    };
  }, [svg, focused]);
}

export function Atlas({
  details,
  embedded = false,
  initialPlace,
  trips,
  onAdd,
}) {
  const Area = embedded ? "section" : "main";
  const svg = useRef(null),
    panel = useRef(null);
  const [zoom, setZoom] = useState(null);
  useAtlasZoom(svg, Boolean(zoom));
  const [active, setActive] = useState(null);
  const [filter, setFilter] = useState("All");
  const [showNcr, setShowNcr] = useState(false);
  function reset() {
    setZoom(null);
    setActive(null);
    label("");
    svg.current
      .querySelector('[aria-pressed="true"]')
      .focus({ preventScroll: true });
  }
  function choosePin(i) {
    panel.current.scrollTop = 0;
    setActive(i);
    pick(pins[i].place.id);
    requestAnimationFrame(() =>
      panel.current?.scrollIntoView({
        block: "nearest",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      }),
    );
  }
  const [region, select] = useState(initialPlace?.state || "Uttarakhand"),
    [q, type] = useState(""),
    [hover, label] = useState("");
  const groupFor = (state) =>
    places
      .filter((p) => p.state === state)
      .sort(
        (a, b) =>
          Number(b.name === "Mussoorie") - Number(a.name === "Mussoorie"),
      );
  const group = useMemo(() => groupFor(region), [region]);
  const allPins = useMemo(() => pinsFor(group), [group]);
  const pins = useMemo(
    () => {
      if (filter === "Abandoned") {
        return showNcr
          ? abandonedPins
          : abandonedPins.filter((pin) => pin.place.state === region);
      }
      return filter === "All"
        ? allPins
        : allPins.filter((pin) => pin.tags.includes(filter));
    },
    [allPins, filter, region, showNcr],
  );
  const current = pins[active];
  const nearbyPins = current
    ? allPins
        .filter(
          (pin) =>
            pin !== current &&
            pin.place === current.place &&
            pin.area === current.area,
        )
        .slice(0, 2)
    : [];
  const [id, pick] = useState(initialPlace?.id ?? 10),
    p = group.find((p) => p.id === id) || group[0];
  function change(state) {
    const path = svg.current.querySelectorAll("path")[regions.indexOf(state)];
    if (path) {
      const box = path.getBBox();
      const scale = 460 / Math.max(box.width, box.height);
      setZoom({
        transform:
          "translate(315px,315px) scale(" +
          scale +
          ") translate(" +
          (-box.x - box.width / 2) +
          "px," +
          (-box.y - box.height / 2) +
          "px)",
      });
    }
    setFilter("All");
    setActive(null);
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
    local = nearby(q, mapCatalog);
  function visit(item) {
    change(item.state);
    pick(item.id);
    details(item);
  }
  function openGem(
    { place, name, key },
    category = place.status ? "Abandoned" : "Hidden gems",
  ) {
    const choices = category === "Abandoned"
      ? abandonedPins
      : pinsFor(groupFor(place.state)).filter((pin) =>
          pin.tags.includes(category),
        );
    const index = choices.findIndex(
      (pin) =>
        pin.key === key || (pin.place === place && pin.stop.name === name),
    );
    if (index < 0) return;
    change(place.state);
    setFilter(category);
    setShowNcr(category === "Abandoned");
    pick(place.id ?? null);
    setActive(index);
    requestAnimationFrame(() => {
      if (!panel.current) return;
      panel.current.scrollTop = 0;
      panel.current.querySelector(".pinBack")?.focus({ preventScroll: true });
      panel.current.scrollIntoView({
        block: "center",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    });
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
            else if (local[0]?.season || local[0]?.status)
              openGem(
                regionalCards.find((card) => card.name === local[0].name),
              );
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
                  onClick={() =>
                    g.season || g.status
                      ? openGem(
                          regionalCards.find((card) => card.name === g.name),
                        )
                      : visit(localGuide(g))
                  }
                >
                  {g.name}
                  <small>{g.area || g.state}</small>
                </button>
              ))}
              {!found.length && !local.length && <More name={q} />}
            </div>
          )}
        </form>
      </div>
      <div className="split">
        <div className={"mapbox" + (zoom ? " focusedMap" : "")}>
          {zoom && (
            <button className="allIndia" onClick={reset}>
              <ArrowRight /> All India
            </button>
          )}
          <select
            aria-label="State or union territory"
            value={zoom ? region : ""}
            onChange={(e) => {
              change(e.target.value);
              if (filter === "Abandoned") {
                setFilter("Abandoned");
                setShowNcr(false);
              }
            }}
          >
            <option value="" disabled>
              Choose a state
            </option>
            {regions.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          {zoom && (
            <div
              className="mapFilters"
              role="group"
              aria-label="Filter highlights"
            >
              {filters.map((name) => (
                <button
                  key={name}
                  aria-pressed={filter === name}
                  onClick={() => {
                    panel.current.scrollTop = 0;
                    setFilter(name);
                    setActive(null);
                    setShowNcr(name === "Abandoned" && ncrStates.includes(region));
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          {zoom && filter === "Abandoned" && (
            <div className="mapFilters" role="group" aria-label="Abandoned map area">
              {[["Delhi NCR", true], [region, false]].map(([name, wholeNcr]) => (
                <button
                  key={name}
                  aria-pressed={showNcr === wholeNcr}
                  onClick={() => {
                    panel.current.scrollTop = 0;
                    setActive(null);
                    setShowNcr(wholeNcr);
                  }}
                >
                  {name}{showNcr === wholeNcr && ` · ${pins.length}`}
                </button>
              ))}
            </div>
          )}
          <div className="mapCanvas">
            <svg
              ref={svg}
              className="india"
              viewBox={`0 0 ${atlasSize} ${atlasSize}`}
              aria-label="India states and union territories"
              data-native-scroll
            >
              <g style={{ transform: zoom?.transform }}>
                {regions.map((n) => (
                  <path
                    vectorEffect="non-scaling-stroke"
                    d={shapes[n]}
                    role="button"
                    tabIndex={zoom && region !== n ? -1 : 0}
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
              </g>
            </svg>
            {zoom && (
              <StateMap
                key={region}
                pins={pins}
                active={active}
                choosePin={choosePin}
              />
            )}
          </div>
          {!zoom && (
            <b>
              <MapPin />
              {hover || region}
            </b>
          )}
          {zoom && (
            <div
              ref={panel}
              className={current ? "pinPanel pinDetails" : "pinPanel"}
              aria-live="polite"
              data-native-scroll
            >
              {current ? (
                <>
                  <button className="pinBack" onClick={() => setActive(null)}>
                    All highlights
                  </button>
                  {current.place.status ? (
                    <AbandonedSiteDetails site={current.place} />
                  ) : (
                    <>
                      <PinVisit
                        key={current.place.id + "-" + current.stop.name}
                        pin={current}
                        trips={trips}
                        onAdd={onAdd}
                      />
                      {current.note && (
                        <div>
                          {current.note}{" "}
                          {current.accessSource && (
                            <a
                              href={current.accessSource}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Entry permits <ExternalLink size={14} />
                            </a>
                          )}
                        </div>
                      )}
                      {current.tags.includes("Local food") && (
                        <a
                          className="dishLink"
                          href={maps(
                            current.place.activities[2] +
                              " near " +
                              current.stop.name +
                              " " +
                              current.place.name,
                          )}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Find {current.place.activities[2]} nearby <ExternalLink />
                        </a>
                      )}
                      {nearbyPins.length > 0 && (
                        <div>
                          Nearby ·{" "}
                          {nearbyPins.map((pin) => pin.stop.name).join(" · ")}
                        </div>
                      )}
                      <div className="pinActions">
                        <a
                          href={maps(current.stop.lat + "," + current.stop.lng)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Directions <ExternalLink />
                        </a>
                        {current.mapSource && (
                          <a
                            href={current.mapSource}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Map source <ExternalLink />
                          </a>
                        )}
                        <button onClick={() => details(current.place)}>
                          Explore {current.place.name} <ArrowRight />
                        </button>
                      </div>
                    </>
                  )}
                </>
              ) : pins.length === 0 ? (
                <p>
                  No mapped {filter.toLowerCase()} in {showNcr && filter === "Abandoned" ? "Delhi NCR" : region} yet.
                  {filter === "Hidden gems" && " Browse other states below."}
                </p>
              ) : (
                pins.map(({ stop, place, landmark, area, title }, i) => (
                  <button
                    className="pinRow"
                    key={place.state + "-" + place.id + "-" + stop.name}
                    onClick={() => choosePin(i)}
                  >
                    <span>{i + 1}</span>
                    {filter === "Local food"
                      ? place.activities[2] + " near " + stop.name
                      : title || stop.name}
                    <small>
                      {place.status || landmark || place.local ? area : place.name}
                    </small>
                  </button>
                ))
              )}
            </div>
          )}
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
      <DiscoveryShelf title="Adventure" options={adventureCards} open={(card) => openGem(card, "Adventure")} />
      <DiscoveryShelf title="Hidden gems" options={gemCards} open={openGem} />
      <details className="sourceNote atlasSources">
        <summary>Map sources and pin notes</summary>
        <p>
          State outlines adapted from{" "}
          <a href="https://github.com/udit-001/india-maps-data">India Maps</a>.
          Towns and landmarks from{" "}
          <a href="https://www.geonames.org/">GeoNames</a> (
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).
        </p>
        <p>
          Some pins mark access points. Food pins show areas to search nearby.
          Some images are illustrative.
        </p>
      </details>
    </Area>
  );
}
