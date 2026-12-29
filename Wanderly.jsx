"use client";

import { motionPreference } from "./motion";
import Journey from "./Journey";
import { itineraryFor, itineraryItems, dayRoute } from "./itineraries";
const DayMap = dynamic(() => import("./DayMap"), { ssr: false });
import {
  destinationPath,
  stories,
  storyFor,
  storyFromSlug,
  storyNames,
} from "./stories";
import dynamic from "next/dynamic";
import { stops as mappedStops } from "./stopData";
import React, { useState, useEffect, useRef } from "react";
import {
  Compass,
  Globe,
  Heart,
  Map,
  Plus,
  MapPin,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  LayoutGrid,
  Mountain,
  TreePalm,
  Landmark,
  Trees,
  Building2,
  Flower2,
  X,
  Trash2,
} from "lucide-react";

import { Cinema, Navigation, Finder } from "./Home";
import { places } from "./places";

const categories = {
  All: LayoutGrid,
  Mountains: Mountain,
  Beaches: TreePalm,
  Heritage: Landmark,
  Nature: Trees,
  Cities: Building2,
  Spiritual: Flower2,
};
const tabs = {
  Explore: Compass,
  "India map": Globe,
  "My trips": Map,
  Saved: Heart,
};
import { currency, format } from "./tripFormat";
import { tripLink } from "./tripLink";
import {
  Atlas,
  Guide,
  More,
  entries,
  match,
  clean,
  localGuide,
  nearby,
} from "./Discovery";
const Mussoorie = dynamic(() => import("./Mussoorie"), {
  ssr: false,
  loading: () => (
    <div className="pad" role="status">
      Loading map…
    </div>
  ),
});

function useStored(key) {
  const [items, set] = useState(null);
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || "[]");
      set(Array.isArray(stored) ? stored : []);
    } catch {
      set([]);
    }
  }, [key]);
  useEffect(() => {
    if (items !== null) localStorage.setItem(key, JSON.stringify(items));
  }, [key, items]);
  return [items ?? [], set];
}
function Modal({ children, close }) {
  const ref = useRef();
  React.useLayoutEffect(() => {
    ref.current.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <article>
        <button aria-label="Close" className="circle close" onClick={close}>
          <X />
        </button>
        <React.Suspense
          fallback={
            <div className="pad" role="status">
              Loading map…
            </div>
          }
        >
          {children}
        </React.Suspense>
      </article>
    </dialog>
  );
}
export default function Wanderly({ initialStory, initialPlace }) {
  const [deepLink] = useState(() =>
    places.find((p) => p.name.toLowerCase() === clean(initialPlace)),
  );
  const [story, changeStory] = useState(initialStory);
  const theme = stories[story];
  const featured = places.find((p) => storyFor(p.name) === story);
  function setJourney(name, { automatic = false, home = false } = {}) {
    const next = storyFor(name);
    const url = new URL(location.href);
    const pathname = home ? "/" : destinationPath(next);
    const changedPage = url.pathname !== pathname;
    url.pathname = pathname;
    url.searchParams.delete("story");
    url.searchParams.delete("place");
    url.hash = "";
    if (changedPage && !automatic) history.pushState(null, "", url);
    else if (url.href !== location.href) history.replaceState(null, "", url);
    changeStory(next);
    if (!automatic) navigate("Explore");
  }
  const selectStory = (name) => setJourney(name);
  const [saved, save] = useStored("wanderly.saved"),
    [trips, setTrips] = useStored("wanderly.trips");
  const [tab, setTab] = useState("Explore"),
    [category, filter] = useState("All"),
    [all, expand] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("arrived");
            observer.unobserve(e.target);
          }
      },
      { threshold: 0 },
    );
    document
      .querySelectorAll(
        ".home .gallery>.title,.home .grid,.home .atlas,.home .continue",
      )
      .forEach((el) => {
        el.classList.add("enter");
        observer.observe(el);
      });
    return () => observer.disconnect();
  }, [tab]);
  const [query, type] = useState(""),
    [term, search] = useState("");
  const [start, setStart] = useState(""),
    [end, setEnd] = useState(""),
    [people, count] = useState(1);
  const [modal, setModal] = useState(deepLink ? "details" : ""),
    [place, pick] = useState(deepLink),
    [active, select] = useState(null);
  useEffect(() => {
    const url = new URL(location.href);
    url.searchParams.delete("story");
    if (modal === "details" && place && !place.local)
      url.searchParams.set("place", place.name);
    else url.searchParams.delete("place");
    if (url.href !== location.href) history.replaceState(null, "", url);
    document.title =
      url.pathname === "/" ? "Wanderly — Explore India" : story + " | Wanderly";
  }, [modal, place, story]);

  useEffect(() => {
    function restoreJourney() {
      const url = new URL(location.href);
      const name =
        url.pathname === "/"
          ? storyNames[0]
          : storyFromSlug(url.pathname.split("/")[2]);
      if (!name) return;
      const linkedPlace = places.find(
        (p) =>
          p.name.toLowerCase() === clean(url.searchParams.get("place") || ""),
      );
      changeStory(name);
      setTab("Explore");
      filter("All");
      search("");
      type("");
      expand(false);
      pick(linkedPlace);
      setModal(linkedPlace ? "details" : "");
    }
    window.addEventListener("popstate", restoreJourney);
    return () => window.removeEventListener("popstate", restoreJourney);
  }, []);
  const explore = tab === "Explore",
    mine = tab === "My trips";
  const results = places.filter(
    (p) =>
      (explore || saved.includes(p.id)) &&
      match(p, term) &&
      (category === "All" || p.tags.includes(category)),
  );
  const latest = trips.reduce(
    (last, t) =>
      !last || (t.modified || t.id) > (last.modified || last.id) ? t : last,
    null,
  );
  function navigate(t) {
    setTab(t);
    filter("All");
    search("");
    type("");
    expand(false);
    setModal("");

    window.scrollTo(0, 0);
  }
  function details(p) {
    if (p.id != null) {
      const previous = JSON.parse(
        localStorage.getItem("wanderly.recent") || "[]",
      );
      localStorage.setItem(
        "wanderly.recent",
        JSON.stringify(
          [p.id, ...previous.filter((i) => i !== p.id)].slice(0, 4),
        ),
      );
    }
    pick(p);
    setModal("details");
  }
  const [stops, setStops] = useState([]);
  const towns = nearby(query);
  const [settings, setSettings] = useState();
  const [planDays, setPlanDays] = useState(3);
  const [useSuggestion, setUseSuggestion] = useState(true);
  const offer = planDays === 3 && !stops.length ? itineraryFor(place) : null;
  const [stopDay, setStopDay] = useState(1);
  const [editorDay, setEditorDay] = useState(1);
  function addFromPin(pin, trip, day) {
    if (!trip) {
      plan(pin.place, [pin.stop.name], undefined, day);
      return;
    }
    const name = pin.stop.name;
    const now = Date.now();
    setTrips((previous) =>
      previous.map((t) => {
        if (
          t.id !== trip.id ||
          t.items.some((item) => item.name === name && Number(item.day) === day)
        )
          return t;
        return {
          ...t,
          modified: now,
          items: [...t.items, { id: now, day, name, cost: 0, paid: false }],
        };
      }),
    );
    edit(trip.id, day);
  }
  function plan(p, selected = [], routeSettings, initialDay = 1) {
    setStopDay(initialDay);
    setPlanDays(Math.max(days, initialDay));
    setUseSuggestion(true);
    setSettings(routeSettings);
    setStops(selected);
    pick(p);
    setModal("plan");
  }
  function edit(id, selectedDay = 1) {
    setEditorDay(selectedDay);
    select(id);
    setModal("edit");
  }
  function submit(e) {
    e.preventDefault();

    search(query.trim());
    expand(true);
    filter("All");
    const found = places.filter((p) => match(p, query));
    const exact = found.find((p) => p.name.toLowerCase() === clean(query));
    if (exact) details(exact);
    else if (towns.length && towns[0].name.toLowerCase() === clean(query))
      details(localGuide(towns[0]));
    else if (found.length === 0 && towns.length === 1)
      details(localGuide(towns[0]));
    else if (found.length === 1) details(found[0]);
    else {
      setModal("");
      requestAnimationFrame(() =>
        document.querySelector(".catalog").scrollIntoView({
          behavior: motionPreference().matches ? "instant" : "smooth",
        }),
      );
    }
  }
  const days =
    start && end ? (Date.parse(end) - Date.parse(start)) / 86400000 + 1 : 3;
  function heart(p) {
    const liked = saved.includes(p.id);
    return (
      <button
        className={"circle fav " + (liked ? "liked" : "")}
        aria-label={(liked ? "Unsave " : "Save ") + p.name}
        onClick={() =>
          save(liked ? saved.filter((i) => i !== p.id) : [...saved, p.id])
        }
      >
        <Heart fill={liked ? "currentColor" : "none"} />
      </button>
    );
  }
  return (
    <div
      className={explore ? "home" : "innerpage"}
      style={
        explore
          ? {
              "--earth": theme.tone,
              "--accent": theme.accent,
              "--landscape": "url(/" + theme.panorama + ".webp)",
            }
          : undefined
      }
    >
      {!explore && (
        <div
          aria-hidden="true"
          key={tab}
          className="panorama"
          style={{
            "--photo":
              "url(" +
              (mine
                ? "/manali-view.webp"
                : tab === "Saved"
                  ? "/alleppey-view.webp"
                  : "/9.webp") +
              ")",
          }}
        />
      )}
      <Navigation
        tab={tab}
        tabs={tabs}
        navigate={navigate}
        home={() => setJourney(storyNames[0], { home: true })}
        search={() => setModal("search")}
        plan={() =>
          plan(
            places.find((p) => p.name.toLowerCase() === clean(query)) ||
              (towns.length && towns[0].name.toLowerCase() === clean(query)
                ? localGuide(towns[0])
                : explore && !query
                  ? featured
                  : null),
          )
        }
      />
      {explore && (
        <Journey
          name={story}
          selectStory={selectStory}
          advanceStory={(name) => setJourney(name, { automatic: true })}
          details={details}
          plan={plan}
          blocked={!!modal}
        />
      )}{" "}
      {tab === "India map" ? (
        <Atlas details={details} trips={trips} onAdd={addFromPin} />
      ) : (
        <main key={tab} className={explore ? "catalog" : "wrap collection"}>
          <div className={explore ? "wrap gallery" : ""}>
            <div className="row title">
              <h2>
                {mine
                  ? "My trips"
                  : !explore
                    ? "Saved destinations"
                    : term
                      ? "Results for “" + term + "”"
                      : all
                        ? "All destinations"
                        : "Popular destinations"}
              </h2>
              {explore && (
                <button
                  className="link"
                  onClick={() => {
                    if (term) {
                      search("");
                      type("");
                      expand(false);
                    } else expand(!all);
                    filter("All");
                  }}
                >
                  {term ? "Clear search" : all ? "Show less" : "View all"}
                  <ArrowRight />
                </button>
              )}
            </div>
            {!mine && (explore || saved.length > 0) && (
              <>
                <div className="filters">
                  {Object.entries(categories).map(([name, Icon]) => (
                    <button
                      key={name}
                      onClick={() => filter(name)}
                      aria-pressed={category === name}
                      className={category === name ? "primary" : ""}
                    >
                      <Icon />
                      {name}
                    </button>
                  ))}
                </div>
                <div className="grid" key={explore ? "explore" : category}>
                  {results
                    .slice(
                      0,
                      all || !explore || category !== "All" ? undefined : 4,
                    )
                    .map((p) => (
                      <div className="card" key={p.id}>
                        <button onClick={() => details(p)}>
                          <img loading="lazy" src={p.image} alt="" />
                          <span>
                            <strong>{p.name}</strong>
                            <MapPin />
                            {p.state}
                          </span>
                        </button>
                        {heart(p)}
                        {explore && stories[storyFor(p.name)] && (
                          <button
                            className="themeLink"
                            onClick={() => selectStory(p.name)}
                            aria-label={
                              "Switch to " + storyFor(p.name) + " journey"
                            }
                          >
                            View story <ArrowRight />
                          </button>
                        )}
                      </div>
                    ))}
                </div>
                {explore &&
                  term &&
                  nearby(term).map((t) => (
                    <button
                      className="trip row"
                      key={t.name + t.state}
                      onClick={() => details(localGuide(t))}
                    >
                      <MapPin />
                      {t.name}, {t.state}
                      <ChevronRight />
                    </button>
                  ))}
                {explore && term && !results.length && !nearby(term).length && (
                  <More name={term} />
                )}
                {!results.length && !nearby(term).length && (
                  <p className="emptytext">
                    {!explore && !saved.length
                      ? "Tap a heart to save a destination here."
                      : "No matching destinations. Try another search or category."}
                  </p>
                )}
              </>
            )}
            {!mine && !explore && !saved.length && (
              <Empty
                action={() => navigate("Explore")}
                details={details}
                heart={heart}
              />
            )}
            {mine &&
              (!trips.length ? (
                <Empty
                  mine
                  action={() => plan(null)}
                  details={details}
                  heart={heart}
                />
              ) : (
                <div className="journeys">
                  {trips.map((t) => (
                    <button
                      key={t.id}
                      className="trip row"
                      onClick={() => edit(t.id)}
                    >
                      <img src={(t.guide || places[t.dest]).image} alt="" />
                      <span>
                        {(t.guide || places[t.dest]).name}
                        <small>
                          {t.start || "Flexible dates"} · {t.days} days ·{" "}
                          {currency(t.budget)} budget
                        </small>
                      </span>
                      <span className="tripbalance">
                        {currency(
                          t.budget -
                            t.items
                              .filter((i) => i.paid)
                              .reduce((sum, i) => sum + i.cost, 0),
                        )}
                        <small>Unspent budget</small>
                      </span>
                      <ChevronRight />
                    </button>
                  ))}
                </div>
              ))}
          </div>
          {explore && (
            <>
              <Cinema
                key={"film-" + story}
                featured={featured}
                theme={theme}
                search={() => setModal("search")}
                details={details}
              />
              <Atlas
                key={story}
                trips={trips}
                onAdd={addFromPin}
                initialPlace={featured}
                details={details}
                embedded
              />
              <section
                className="continue wrap"
                style={{ "--banner-position": theme.bannerPosition }}
              >
                <div>
                  <h2>{latest ? "Continue your trip" : "Where to next?"}</h2>
                  {latest && (
                    <p>
                      {(latest.guide || places[latest.dest]).name} ·{" "}
                      {latest.start || "Flexible dates"} ·{" "}
                      {currency(
                        latest.budget -
                          latest.items.reduce(
                            (sum, x) => sum + (x.paid ? x.cost : 0),
                            0,
                          ),
                      )}{" "}
                      left
                    </p>
                  )}
                </div>
                <button
                  className="primary"
                  onClick={() => (latest ? edit(latest.id) : plan(null))}
                >
                  {latest ? "Continue trip" : "Plan your first trip"}{" "}
                  <ArrowRight />
                </button>
              </section>
              <footer className="wrap">
                <b>Wanderly</b>
                <a href="https://commons.wikimedia.org/wiki/File:Jaisalmer_fort_at_night_(cropped).jpg">
                  Jaisalmer Fort · CC0
                </a>
                <a href="https://www.geonames.org/">GeoNames</a>
                <a href="https://www.openstreetmap.org/copyright">
                  OpenStreetMap
                </a>
              </footer>
            </>
          )}
        </main>
      )}
      {modal && (
        <Modal key={modal} close={() => setModal("")}>
          {modal === "search" && (
            <Finder
              {...{
                query,
                type,
                start,
                setStart,
                end,
                setEnd,
                people,
                count,
                submit,
                details,
                navigate,
              }}
            />
          )}
          {modal === "details" && (
            <>
              {place.name === "Mussoorie" ? (
                <Mussoorie
                  place={place}
                  rows={entries(place)}
                  plan={plan}
                  heart={heart(place)}
                  story={() => selectStory(place.name)}
                />
              ) : (
                <>
                  {!place.local && heart(place)}
                  <Guide
                    place={place}
                    plan={plan}
                    story={
                      !place.local && stories[storyFor(place.name)]
                        ? () => selectStory(place.name)
                        : null
                    }
                  />
                </>
              )}
            </>
          )}
          {modal === "plan" && (
            <form
              className="pad"
              onSubmit={(e) => {
                e.preventDefault();
                const { dailyTransport, ...data } = Object.fromEntries(
                  new FormData(e.target),
                );
                const t = {
                  ...data,
                  id: Date.now(),
                  guide: place?.local ? place : undefined,
                  suggested: Boolean(offer && useSuggestion),
                  routes: { 1: settings },
                  items:
                    offer && useSuggestion
                      ? itineraryItems(
                          offer,
                          data.people,
                          Number(dailyTransport),
                        )
                      : stops.map((name, i) => ({
                          name,
                          day: stopDay,
                          paid: false,
                          cost: 0,
                          id: i + 1,
                        })),
                };
                setTrips([t, ...trips]);
                edit(t.id, stopDay);
              }}
            >
              <h2>Plan a trip</h2>
              {stops.length > 0 && (
                <small>
                  Selected stops start on day {stopDay}. Move them to other days
                  in your itinerary.
                </small>
              )}
              <label>
                Destination
                <select
                  name="dest"
                  required
                  defaultValue={place?.id ?? ""}
                  onChange={(e) =>
                    pick(
                      e.target.value === "local"
                        ? place
                        : places[e.target.value],
                    )
                  }
                >
                  {place?.local && <option value="local">{place.name}</option>}
                  <option value="">Choose a destination</option>
                  {places
                    .filter(
                      (p) =>
                        !place?.local && (!stops.length || p.id === place.id),
                    )
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}, {p.state}
                      </option>
                    ))}
                </select>
              </label>
              <div className="row">
                <label>
                  Start date (optional)
                  <input type="date" name="start" defaultValue={start} />
                </label>
                <label>
                  Days
                  <input
                    required
                    type="number"
                    name="days"
                    max="365"
                    min={stopDay}
                    defaultValue={planDays}
                    onChange={(e) => setPlanDays(Number(e.target.value))}
                  />
                </label>
              </div>
              <div className="row">
                <label>
                  Travellers
                  <input
                    required
                    name="people"
                    type="number"
                    min="1"
                    defaultValue={people}
                  />
                </label>
                <label>
                  Total budget (₹)
                  <input
                    required
                    name="budget"
                    type="number"
                    min="0"
                    placeholder="e.g. 20000"
                  />
                </label>
              </div>
              {offer && (
                <section className="dailyOffer" key={place.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={useSuggestion}
                      onChange={(e) => setUseSuggestion(e.target.checked)}
                    />
                    Start with the 3-day {place.name} route
                  </label>
                  {useSuggestion && (
                    <>
                      {offer.areas.map((area, index) => {
                        const dailyStops = offer.suggested.filter(
                          (stop) => stop.day === index + 1,
                        );
                        const { minutes } = dayRoute(
                          place.name,
                          offer,
                          dailyStops,
                        );
                        return (
                          <div key={area}>
                            <b>
                              Day {index + 1} · {area}
                            </b>
                            <small>
                              {dailyStops.map((s) => s.name).join(" → ")} ·{" "}
                              {minutes} min travel
                            </small>
                          </div>
                        );
                      })}
                      <small>
                        {currency(
                          offer.suggested.reduce(
                            (sum, stop) => sum + stop.allowance,
                            0,
                          ),
                        )}{" "}
                        per person for food and drinks. Add stays and tickets
                        separately.
                      </small>
                      <label className="transportBudget">
                        Daily transport allowance for the group (₹)
                        <input
                          name="dailyTransport"
                          type="number"
                          min="0"
                          required
                          defaultValue={offer.transport}
                        />
                      </label>
                      <small>
                        Use your own estimate or enter 0. This allowance stays
                        fixed when stops move.
                      </small>
                    </>
                  )}
                </section>
              )}
              <button className="primary wide">
                Create itinerary
                <ArrowRight />
              </button>
            </form>
          )}
          {modal === "edit" && (
            <Planner
              initialDay={editorDay}
              finish={() => navigate("My trips")}
              trip={trips.find((t) => t.id === active)}
              update={(trip) =>
                setTrips(
                  trips.map((t) =>
                    t.id === active ? { ...trip, modified: Date.now() } : t,
                  ),
                )
              }
              remove={() => {
                setTrips(trips.filter((t) => t.id !== active));
                navigate("My trips");
              }}
            />
          )}
        </Modal>
      )}
    </div>
  );
}

function Empty({ mine, action, details, heart }) {
  return (
    <div className="empty">
      <section>
        <div>
          {mine ? <Map /> : <Heart />}
          <h3>{mine ? "Plan your first trip" : "Save a place for later"}</h3>
          <p>
            {mine
              ? "Choose a destination, build your itinerary and track spending as you go."
              : "Tap the heart on a destination to keep its guide here."}
          </p>
        </div>
        <button className="primary" onClick={action}>
          {mine ? "Create a trip" : "Explore destinations"}
          <ArrowRight />
        </button>
      </section>
      <h3>Places to explore</h3>
      <div className="grid">
        {[10, 4, 1, 2].map((id) => {
          const p = places[id];
          return (
            <div key={id} className="card">
              <button onClick={() => details(p)}>
                <img src={p.image} alt="" />
                <span>
                  <strong>{p.name}</strong>
                  <MapPin />
                  {p.state}
                </span>
              </button>
              {heart(p)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
function Planner({ trip: t, update, remove, finish, initialDay }) {
  const [preview, view] = useState(false);
  const [day, setDay] = useState(initialDay),
    [name, setName] = useState("");
  const p = t.guide || places[t.dest],
    total = t.items.reduce((s, i) => s + i.cost, 0),
    spent = t.items.reduce((s, i) => s + (i.paid ? i.cost : 0), 0);
  const today = t.items.filter((i) => i.day === day);
  const template = React.useMemo(
    () => (t.suggested || p.name === "Goa" ? itineraryFor(p) : null),
    [p, t.suggested],
  );
  const route = template ? dayRoute(p.name, template, today) : null;
  if (preview)
    return (
      <Mussoorie
        place={p}
        rows={entries(p)}
        day={day}
        initial={today.map((i) => i.name)}
        settings={t.routes?.[day]}
        back={() => view(false)}
        plan={(_, names, options) => {
          const mapNames = new Set(mappedStops.map((s) => s.name));
          const existing = today.filter((i) => mapNames.has(i.name));
          const removed = existing.filter((i) => !names.includes(i.name));
          if (
            removed.length &&
            !confirm(
              "Remove " +
                removed.length +
                " deselected stop(s) and their costs from this day?",
            )
          )
            return;
          const updated = names.map(
            (name, index) =>
              existing.find((i) => i.name === name) || {
                name,
                day,
                cost: 0,
                paid: false,
                id: Date.now() + index,
              },
          );
          update({
            ...t,
            routes: { ...t.routes, [day]: options },
            items: [
              ...t.items.filter((i) => !existing.includes(i)),
              ...updated,
            ],
          });
          view(false);
        }}
      />
    );
  function change(item, props) {
    update({
      ...t,
      items: t.items.map((i) => (i === item ? { ...i, ...props } : i)),
    });
  }
  return (
    <div className="pad planner">
      <div
        className="planhead"
        style={{
          backgroundImage:
            "linear-gradient(90deg,#091c16c9,#132d222b),url(" + p.image + ")",
        }}
      >
        <h2>{p.name}</h2>
        <p>
          {t.days} days · {t.people} traveller{t.people > 1 ? "s" : ""} · Saved
          on this browser
        </p>
      </div>
      <ShareTrip trip={t} place={p} />
      <div className="budget">
        <div className="row">
          Budget (₹)
          <input
            aria-label="Budget"
            type="number"
            min="0"
            value={t.budget}
            onChange={(e) =>
              update({
                ...t,
                budget:
                  e.target.value === "" ? "" : Math.max(0, e.target.value),
              })
            }
          />
        </div>
        <div className="meter" aria-hidden="true">
          <span
            style={{
              width: Math.min(100, (total / Math.max(1, t.budget)) * 100) + "%",
            }}
          />
          <span
            style={{
              width: Math.min(100, (spent / Math.max(1, t.budget)) * 100) + "%",
            }}
          />
        </div>
        Planned {currency(total)} · Spent {currency(spent)}
        {t.people > 1 && (
          <small>{currency(total / t.people)} planned per person</small>
        )}
        <strong style={{ color: total > t.budget ? "#af4119" : "inherit" }}>
          {currency(Math.abs(t.budget - total))}{" "}
          {total > t.budget ? "over budget" : "left to plan"}
        </strong>
      </div>
      {template && Number(t.days) === 3 && (
        <div className="dailyDays">
          {template.areas.map((area, index) => {
            const items = t.items.filter((item) => item.day === index + 1);
            return (
              <button
                key={area}
                aria-pressed={day === index + 1}
                onClick={() => setDay(index + 1)}
              >
                <small>Day {index + 1}</small>
                <b>{area}</b>
                <small>
                  {dayRoute(p.name, template, items).points.length} mapped ·{" "}
                  {currency(items.reduce((sum, item) => sum + item.cost, 0))}
                </small>
              </button>
            );
          })}
        </div>
      )}
      <div className="row daybar">
        <button
          aria-label="Previous day"
          disabled={day === 1}
          onClick={() => setDay(day - 1)}
        >
          <ChevronLeft />
        </button>
        <b key={day}>
          Day {day}
          {t.start && " · " + format(t.start, day - 1)}
        </b>
        <button
          aria-label="Next day"
          disabled={day >= t.days}
          onClick={() => setDay(day + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      {p.name === "Mussoorie" && (
        <button className="review dayroute" onClick={() => view(true)}>
          <MapPin />
          Day {day} map &amp; route
          <ArrowRight />
        </button>
      )}
      {template && (
        <RouteSummary
          destination={p.name}
          stops={template.stops}
          route={route}
          items={today}
        />
      )}
      {today.map((i, index) => {
        const leg = route?.legs[index];
        return (
          <React.Fragment key={i.id}>
            {leg?.travel > 0 && (
              <div className="dailyLeg">
                ↓ About {leg.travel} min {leg.mode}
              </div>
            )}
            {leg?.stop && (
              <div className="dailyStop">
                <b>
                  {leg.number} · {template.areas[leg.stop.day - 1] ?? p.name}
                </b>{" "}
                · {leg.stop.note}
              </div>
            )}
            <div
              className={template ? "line item dailyItem" : "line item"}
              data-mapped={leg?.stop ? "true" : undefined}
            >
              <label>
                <input
                  type="checkbox"
                  checked={i.paid}
                  onChange={() => change(i, { paid: !i.paid })}
                />
                Paid
              </label>
              <span>
                {i.name}
                {t.days > 1 && (
                  <select
                    aria-label={"Move " + i.name}
                    value={i.day}
                    onChange={(e) => {
                      const target = Number(e.target.value);
                      if (template)
                        update({
                          ...t,
                          items: [
                            ...t.items.filter((item) => item !== i),
                            { ...i, day: target },
                          ],
                        });
                      else change(i, { day: target });
                    }}
                  >
                    {Array.from({ length: +t.days }, (_, i) => (
                      <option value={i + 1} key={i}>
                        Day {i + 1}
                      </option>
                    ))}
                  </select>
                )}
              </span>
              ₹
              <input
                aria-label="Cost"
                type="number"
                min="0"
                value={i.cost || ""}
                placeholder="0"
                onChange={(e) =>
                  change(i, { cost: Math.max(0, +e.target.value) })
                }
              />
              <button
                aria-label="Remove activity"
                onClick={() =>
                  update({ ...t, items: t.items.filter((x) => x !== i) })
                }
              >
                <X />
              </button>
            </div>
          </React.Fragment>
        );
      })}
      <form
        className="row add"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          update({
            ...t,
            items: [
              ...t.items,
              {
                id: Date.now(),
                name,
                day,
                cost: +e.target.cost.value,
                paid: false,
              },
            ],
          });
          setName("");
          e.target.reset();
        }}
      >
        <input
          required
          placeholder="Activity or expense"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="number"
          name="cost"
          min="0"
          step="0.01"
          placeholder="₹ Cost"
        />
        <button aria-label="Add activity" className="primary">
          <Plus />
        </button>
      </form>
      {template && (
        <div className="ideas">
          {template.stops
            .filter((stop) => !t.items.some((item) => item.name === stop.name))
            .map((stop) => (
              <button
                key={stop.name}
                onClick={() =>
                  update({
                    ...t,
                    items: [
                      ...t.items,
                      {
                        name: stop.name,
                        day,
                        cost: stop.allowance * t.people,
                        id: Date.now(),
                        paid: false,
                      },
                    ],
                  })
                }
              >
                + {stop.name}
              </button>
            ))}
        </div>
      )}
      <small>Suggestions for {p.name}</small>
      <div className="ideas">
        {entries(p)
          .filter(
            ([, a]) =>
              !template || !template.stops.some((stop) => stop.name === a),
          )
          .map(([, a]) => (
            <button key={a} onClick={() => setName(a)}>
              {a}
            </button>
          ))}
      </div>
      {template && (
        <button className="primary wide" onClick={finish}>
          Save to My trips <ArrowRight />
        </button>
      )}
      <button
        className="delete"
        onClick={() => {
          if (confirm("Delete this trip and all its expenses?")) remove();
        }}
      >
        <Trash2 />
        Delete trip
      </button>
    </div>
  );
}

function RouteSummary({ destination, stops, route, items }) {
  const { minutes, points } = route;
  const amount = items.reduce((sum, item) => sum + item.cost, 0);
  return (
    <section className="dailyDay">
      <div className="row">
        <strong>
          {points.length} mapped · {minutes} min travel
        </strong>
        <b>{currency(amount)} planned</b>
      </div>
      {points.length > 0 && (
        <DayMap
          destination={destination}
          locations={stops}
          ids={points.map((point) => point.index).join(",")}
        />
      )}
      <small>
        {!items.length
          ? "Add a stop below or move one here from another day."
          : "Edit group costs in ₹. Stop estimates cover food and drinks. Add stays and tickets separately."}
      </small>
      {points.length > 0 && (
        <small>
          Dashed lines show stop order. Walking and driving estimates between
          access points exclude live traffic and hotel transfers.{" "}
          <a href="https://project-osrm.org/">OSRM</a> ·{" "}
          <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>
        </small>
      )}
    </section>
  );
}

function ShareTrip({ trip, place }) {
  const [costs, setCosts] = useState(true);
  const [status, setStatus] = useState("");
  const field = useRef(null);
  const link = tripLink(trip, place, costs);
  useEffect(() => setStatus(""), [link]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setStatus("Link copied");
    } catch {
      field.current.focus();
      field.current.select();
      setStatus("Copy the selected link manually.");
    }
  }
  return (
    <details className="tripShare">
      <summary>Share trip</summary>
      <small>
        Anyone with this link can view a copy of your dates, group size and
        activities. Copy a new link after edits.
      </small>
      <label>
        <input
          type="checkbox"
          checked={costs}
          onChange={(e) => setCosts(e.target.checked)}
        />{" "}
        Include budget and costs
      </label>
      <input
        ref={field}
        aria-label="Trip link"
        readOnly
        value={link}
        onFocus={(e) => e.target.select()}
      />
      <div className="row">
        <button className="primary" onClick={copy}>
          Copy link
        </button>
        <a href={link} target="_blank" rel="noopener noreferrer">
          Preview
        </a>
      </div>
      <small role="status">{status}</small>
    </details>
  );
}
