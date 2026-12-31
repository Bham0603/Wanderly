"use client";

import { motionPreference } from "./motion";
import TripStopPicker from "./TripStopPicker";
import Journey from "./Journey";
import {
  itineraryFor,
  itineraryItems,
  dayRoute,
  groupStops,
} from "./itineraries";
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
import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Compass,
  Globe,
  Heart,
  Map,
  Plus,
  MapPin,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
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
import { currency, format, spentOn } from "./tripFormat";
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
function Modal({ children, close, kind, theme, guide }) {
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
      className={guide ? "glassSheet guideSheet" : "glassSheet"}
      aria-labelledby={guide ? "guide-title" : undefined}
      aria-label={
        guide
          ? undefined
          : {
              search: "Find a destination",
              details: "Mussoorie map and attractions",
              plan: "Plan a trip",
            }[kind]
      }
      style={{
        "--earth": theme.tone,
        "--accent": theme.accent,
      }}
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
      select(null);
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
  const activeTrip = trips.find((t) => t.id === active);
  const tripPlace = activeTrip?.guide || places[activeTrip?.dest];
  const tripTheme = tripPlace && stories[storyFor(tripPlace.name)];
  const pageTheme = tripTheme || theme;
  const modalPlace = modal === "search" ? null : place;
  const modalTheme = stories[storyFor(modalPlace?.name)] || theme;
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
    select(null);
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
  const [tripStart, setTripStart] = useState("");
  const [useSuggestion, setUseSuggestion] = useState(true);
  const [organize, setOrganize] = useState(true);
  const planTemplate = useMemo(() => itineraryFor(place), [place]);
  const offer = planDays === 3 && !stops.length ? planTemplate : null;
  const mappedCount =
    planTemplate?.stops.filter((stop) => stops.includes(stop.name)).length ?? 0;
  const canOrganize = planDays > 1 && mappedCount > 1;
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
          t.items.some(
            (item) =>
              !item.expense && item.name === name && Number(item.day) === day,
          )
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
    setTripStart(start);
    setUseSuggestion(true);
    setOrganize(initialDay === 1);
    setSettings(routeSettings);
    setStops(selected);
    pick(p);
    setModal("plan");
  }
  function edit(id, selectedDay = 1) {
    navigate("My trips");
    setEditorDay(selectedDay);
    select(id);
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
      setTab("Explore");
      select(null);
      requestAnimationFrame(() =>
        document.querySelector(".catalog")?.scrollIntoView({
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
      className={
        explore ? "home" : activeTrip ? "innerpage tripPage" : "innerpage"
      }
      style={{
        "--earth": pageTheme.tone,
        "--accent": pageTheme.accent,
        "--landscape":
          tripPlace && !tripTheme
            ? `url(${tripPlace.image})`
            : `url(/${pageTheme.panorama}.webp)`,
      }}
    >
      {!explore && <div aria-hidden="true" key={tab} className="panorama" />}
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
      {activeTrip ? (
        <Planner
          key={activeTrip.id}
          initialDay={editorDay}
          theme={pageTheme}
          finish={() => navigate("My trips")}
          trip={activeTrip}
          update={(trip) =>
            setTrips((current) =>
              current.map((t) =>
                t.id === activeTrip.id ? { ...trip, modified: Date.now() } : t,
              ),
            )
          }
          remove={() => {
            setTrips((current) =>
              current.filter((t) => t.id !== activeTrip.id),
            );
            navigate("My trips");
          }}
        />
      ) : tab === "India map" ? (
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
                          {t.start
                            ? new Date(
                                t.start + "T00:00:00Z",
                              ).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                                timeZone: "UTC",
                              })
                            : "Flexible dates"}{" "}
                          · {t.days} {Number(t.days) === 1 ? "day" : "days"}
                        </small>
                      </span>
                      <span className="tripbalance">
                        {currency(
                          t.budget -
                            t.items.reduce((sum, i) => sum + spentOn(i), 0),
                        )}
                        <small>Budget left</small>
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
                          latest.items.reduce((sum, x) => sum + spentOn(x), 0),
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
        <Modal
          key={modal}
          close={() => setModal("")}
          kind={modal}
          theme={modalTheme}
          guide={modal === "details" && place.name !== "Mussoorie"}
        >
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
              className="pad tripSetup"
              onSubmit={(e) => {
                e.preventDefault();
                const { dailyTransport, ...data } = Object.fromEntries(
                  new FormData(e.target),
                );
                const auto = canOrganize && organize;
                const items =
                  offer && useSuggestion
                    ? itineraryItems(offer, data.people, Number(dailyTransport))
                    : stops.map((name, i) => ({
                        name,
                        day: stopDay,
                        paid: false,
                        cost: 0,
                        id: i + 1,
                      }));
                const t = {
                  ...data,
                  id: Date.now(),
                  guide: place?.local ? place : undefined,
                  suggested: Boolean((offer && useSuggestion) || mappedCount),
                  organized: auto,
                  routes: { [stopDay]: settings },
                  items: auto
                    ? groupStops(
                        place.name,
                        planTemplate,
                        items,
                        Number(data.days),
                      )
                    : items,
                };
                setTrips([t, ...trips]);
                edit(t.id, stopDay);
              }}
            >
              <h2>Plan a trip</h2>
              {stops.length > 0 && !(canOrganize && organize) && (
                <small>
                  Selected stops start on day {stopDay}. You can move them in
                  the itinerary.
                </small>
              )}
              <label>
                Destination
                <select
                  name="dest"
                  aria-label="Destination"
                  required
                  value={place?.id ?? ""}
                  onChange={(e) => {
                    setStops([]);
                    setSettings(undefined);
                    setStopDay(1);
                    setOrganize(true);
                    setUseSuggestion(true);
                    pick(places[e.target.value] ?? null);
                  }}
                >
                  {place?.local && <option value="local">{place.name}</option>}
                  <option value="" disabled>
                    Choose a destination
                  </option>
                  {places.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}, {p.state}
                    </option>
                  ))}
                </select>
              </label>
              {place && (
                <TripStopPicker
                  key={`${place.state}-${place.name}`}
                  place={place}
                  selected={stops}
                  toggle={(name) =>
                    setStops((current) =>
                      current.includes(name)
                        ? current.filter((stop) => stop !== name)
                        : [...current, name],
                    )
                  }
                />
              )}
              <div className="row">
                <label>
                  Start date (optional)
                  <input
                    type="date"
                    name="start"
                    value={tripStart}
                    onChange={(e) => setTripStart(e.target.value)}
                  />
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
              {tripStart &&
                Number.isInteger(planDays) &&
                planDays >= stopDay &&
                planDays <= 365 && (
                  <small className="tripEnd">
                    Last day · {format(tripStart, planDays - 1)}
                  </small>
                )}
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
              {canOrganize && (
                <section className="dailyOffer">
                  <label>
                    <input
                      type="checkbox"
                      checked={organize}
                      onChange={(e) => setOrganize(e.target.checked)}
                    />
                    Group nearby stops across {planDays} days
                  </label>
                  <small>
                    Wanderly groups stops with route data by estimated travel
                    and visit time. You can move stops afterwards.
                  </small>
                </section>
              )}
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
              <div className="tripSetupFooter">
                <button className="primary wide">
                  Create itinerary <ArrowRight />
                </button>
              </div>
            </form>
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
function Planner({ trip: t, update, remove, finish, initialDay, theme }) {
  const [preview, view] = useState(false);
  const [spending, showSpending] = useState(false);
  const [day, setDay] = useState(initialDay),
    [name, setName] = useState("");
  const p = t.guide || places[t.dest],
    total = t.items.reduce((s, i) => s + i.cost, 0),
    spent = t.items.reduce((s, i) => s + spentOn(i), 0);
  const dayItems = t.items.filter((i) => Number(i.day) === day);
  const today = dayItems.filter((i) => !i.expense);
  const available = useMemo(() => itineraryFor(p), [p]);
  const template = t.suggested || p.name === "Goa" ? available : null;
  const route = template ? dayRoute(p.name, template, today) : null;
  const grouped = useMemo(
    () => groupStops(p.name, available, t.items, Number(t.days)),
    [p.name, available, t.items, t.days],
  );
  const title = useRef(null);
  useEffect(() => title.current?.focus({ preventScroll: true }), []);
  const routeEditor = preview && (
    <Modal close={() => view(false)} kind="details" theme={theme}>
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
                " deselected stop(s) from this day? Recorded spending will stay in your trip.",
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
              ...removed
                .filter((i) => i.paid || i.actual != null)
                .map(asExpense),
              ...updated,
            ],
          });
          view(false);
        }}
      />
    </Modal>
  );
  function change(item, props) {
    update({
      ...t,
      items: t.items.map((i) => (i === item ? { ...i, ...props } : i)),
    });
  }
  return (
    <main className="wrap pad planner glassSheet" aria-labelledby="trip-name">
      <header className="tripHeading">
        <button className="tripBack" onClick={finish}>
          <ArrowLeft /> Back to trips
        </button>
        <h1 id="trip-name" ref={title} tabIndex={-1}>
          {p.name}
        </h1>
        <p>
          {t.start && <>{format(t.start)} · </>}
          {t.days} {Number(t.days) === 1 ? "day" : "days"} · {t.people}{" "}
          traveller{t.people > 1 ? "s" : ""} · Saved on this device
        </p>
      </header>
      <div className="tripToolbar">
        <div className="plannerViews" role="group" aria-label="Trip view">
          <button aria-pressed={!spending} onClick={() => showSpending(false)}>
            Itinerary
          </button>
          <button aria-pressed={spending} onClick={() => showSpending(true)}>
            Spending
          </button>
        </div>
        <details className="tripSettings">
          <summary>Trip settings</summary>
          <div className="tripSettingsBody">
            <ShareTrip trip={t} place={p} />
            {Number(t.days) > 1 && grouped !== t.items && (
              <button
                className="tripAction"
                onClick={() => {
                  update({
                    ...t,
                    items: grouped,
                    suggested: true,
                    organized: true,
                  });
                  setDay(1);
                }}
              >
                <MapPin /> Organize nearby stops
              </button>
            )}
            <button
              className="delete"
              onClick={() => {
                if (confirm("Delete this trip and all its expenses?")) remove();
              }}
            >
              <Trash2 /> Delete trip
            </button>
          </div>
        </details>
      </div>
      {spending && (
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
                width:
                  Math.min(100, (total / Math.max(1, t.budget)) * 100) + "%",
              }}
            />
            <span
              style={{
                width:
                  Math.min(100, (spent / Math.max(1, t.budget)) * 100) + "%",
              }}
            />
          </div>
          Planned {currency(total)} · Spent {currency(spent)}
          {t.people > 1 && (
            <small>{currency(total / t.people)} planned per person</small>
          )}
          <strong className={total > t.budget ? "overBudget" : undefined}>
            {currency(Math.abs(t.budget - total))}{" "}
            {total > t.budget ? "over budget" : "left to plan"}
          </strong>
        </div>
      )}
      <section
        className="tripDayPanel"
        aria-label={`Day ${day} ${spending ? "spending" : "itinerary"}`}
      >
        <div className="row daybar">
          <button
            aria-label="Previous day"
            disabled={day === 1}
            onClick={() => setDay(day - 1)}
          >
            <ChevronLeft />
          </button>
          <select
            aria-label="Trip day"
            value={day}
            onChange={(e) => setDay(Number(e.target.value))}
          >
            {Array.from({ length: Number(t.days) }, (_, index) => (
              <option value={index + 1} key={index}>
                Day {index + 1}
                {t.start && ` · ${format(t.start, index)}`}
              </option>
            ))}
          </select>
          <button
            aria-label="Next day"
            disabled={day >= t.days}
            onClick={() => setDay(day + 1)}
          >
            <ChevronRight />
          </button>
        </div>
        {spending ? (
          <TripSpending
            items={dayItems}
            balance={Number(t.budget) - spent}
            change={change}
            add={(expense) =>
              update({
                ...t,
                items: [
                  ...t.items,
                  {
                    ...expense,
                    id: Date.now(),
                    day,
                    cost: 0,
                    paid: true,
                    expense: true,
                  },
                ],
              })
            }
            remove={(item) =>
              update({ ...t, items: t.items.filter((i) => i !== item) })
            }
          />
        ) : (
          <>
            {p.name === "Mussoorie" && (
              <button className="review dayroute" onClick={() => view(true)}>
                <MapPin />
                Day {day} map &amp; route
                <ArrowRight />
              </button>
            )}
            {route?.points.length > 0 && p.name !== "Mussoorie" && (
              <RouteSummary
                destination={p.name}
                stops={template.stops}
                route={route}
                items={today}
              />
            )}
            {!today.length && <p className="tripEmptyDay">No stops planned for this day.</p>}
            {today.map((i, index) => {
              const leg = route?.legs[index];
              return (
                <details
                  key={i.id}
                  className="item tripStop"
                  data-mapped={leg?.stop ? "true" : undefined}
                >
                  <summary>
                    <span className="tripStopName">
                      {i.name}
                      {leg?.travel > 0 && (
                        <small>{leg.travel} min from previous stop</small>
                      )}
                    </span>
                    <ChevronRight aria-hidden="true" />
                  </summary>
                  <div className="tripStopControls">
                    {leg?.stop?.note && (
                      <small className="tripStopNote">{leg.stop.note}</small>
                    )}
                    {i.actual != null ? (
                      <small>Spent {currency(i.actual)}</small>
                    ) : (
                      <label>
                        <input
                          type="checkbox"
                          checked={i.paid}
                          onChange={() => change(i, { paid: !i.paid })}
                        />
                        Paid
                      </label>
                    )}
                    {t.days > 1 && (
                      <label>
                        Move to day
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
                      </label>
                    )}
                    <label>
                      Estimated cost (₹)
                      <input
                        aria-label="Cost"
                        type="number"
                        min="0"
                        step="0.01"
                        value={i.cost || ""}
                        placeholder="0"
                        onChange={(e) =>
                          change(i, { cost: Math.max(0, +e.target.value) })
                        }
                      />
                    </label>
                    <button
                      aria-label="Remove activity"
                      onClick={() =>
                        update({
                          ...t,
                          items: t.items.flatMap((item) =>
                            item !== i
                              ? [item]
                              : item.paid || item.actual != null
                                ? [asExpense(item)]
                                : [],
                          ),
                        })
                      }
                    >
                      <X /> Remove
                    </button>
                  </div>
                </details>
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
                aria-label="Activity name"
                placeholder="Add a place or activity"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                type="number"
                name="cost"
                aria-label="Estimated cost"
                min="0"
                step="0.01"
                placeholder="₹ Cost"
              />
              <button aria-label="Add activity" className="primary">
                <Plus />
              </button>
            </form>
            <details className="tripSuggestions">
              <summary>Suggested places</summary>
              {template && (
                <div className="ideas">
                  {template.stops
                    .filter(
                      (stop) =>
                        !t.items.some(
                          (item) => !item.expense && item.name === stop.name,
                        ),
                    )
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
              <div className="ideas">
                {entries(p)
                  .filter(
                    ([, a]) =>
                      !template ||
                      !template.stops.some((stop) => stop.name === a),
                  )
                  .map(([, a]) => (
                    <button key={a} onClick={() => setName(a)}>
                      {a}
                    </button>
                  ))}
              </div>
            </details>
          </>
        )}
      </section>
      {routeEditor}
    </main>
  );
}

function asExpense(item) {
  return { ...item, cost: 0, actual: spentOn(item), paid: true, expense: true };
}

function TripSpending({ items, balance, change, add, remove }) {
  const actual = items.reduce((sum, item) => sum + spentOn(item), 0);
  return (
    <section className="tripSpending" aria-label="Actual spending">
      <div className="row">
        <h3>Actual spending</h3>
        <strong>{currency(actual)}</strong>
      </div>
      <small>
        Record what you paid for each stop or add an expense for this day.
      </small>
      <small>
        {currency(Math.abs(balance))}{" "}
        {balance < 0 ? "over the trip budget" : "left in the trip budget"}
      </small>
      {items.map((item) => (
        <div key={item.id} className="spendingRow">
          <div>
            {item.name}
            {!item.expense && <small>{currency(item.cost)} estimated</small>}
          </div>
          <label>
            Paid (₹)
            <input
              aria-label={`Actual spending for ${item.name}`}
              type="number"
              min="0"
              step="0.01"
              placeholder="0"
              value={item.actual ?? (item.paid ? item.cost : "")}
              onChange={(e) => {
                const value = e.target.value;
                change(item, {
                  actual: value === "" ? null : Math.max(0, Number(value)),
                  paid: value !== "",
                });
              }}
            />
          </label>
          {item.expense && (
            <button
              aria-label={`Remove expense ${item.name}`}
              onClick={() => remove(item)}
            >
              <X />
            </button>
          )}
        </div>
      ))}
      <form
        className="row add"
        onSubmit={(e) => {
          e.preventDefault();
          const fields = new FormData(e.currentTarget);
          const name = fields.get("description").trim();
          if (!name) return;
          add({ name, actual: Number(fields.get("amount")) });
          e.currentTarget.reset();
        }}
      >
        <input
          name="description"
          aria-label="Expense description"
          placeholder="Expense description"
          required
        />
        <input
          name="amount"
          aria-label="Actual amount"
          type="number"
          min="0"
          step="0.01"
          placeholder="₹ Paid"
          required
        />
        <button className="primary" aria-label="Add expense">
          <Plus />
        </button>
      </form>
    </section>
  );
}

function RouteSummary({ destination, stops, route, items }) {
  const { minutes, points } = route;
  const [open, setOpen] = useState(false);
  return (
    <details
      className="dailyDay tripDayMap"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>
        Day map <small>{minutes} min travel</small>
      </summary>
      {open && (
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
    </details>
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
