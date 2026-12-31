"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { places } from "../../places";
import { stories, storyFor, destinationPath } from "../../stories";
import { dayRoute, itineraryFor } from "../../itineraries";
import { readTrip } from "../../tripLink";
import { currency, format } from "../../tripFormat";
import "./trip.css";

const DayMap = dynamic(() => import("../../DayMap"), { ssr: false });
const total = (items) => items.reduce((sum, item) => sum + item.cost, 0);

export default function SharedTrip() {
  const [trip, setTrip] = useState();
  const [day, select] = useState(0);
  useEffect(() => {
    function load() {
      select(0);
      setTrip(readTrip(location.hash));
    }
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);
  if (!trip)
    return (
      <main className="wrap">
        <h2>
          {trip === undefined
            ? "Opening itinerary…"
            : "This trip link is incomplete"}
        </h2>
        {trip === null && <p>Ask the traveller to copy the full link again.</p>}
        <a href="/">Explore Wanderly</a>
      </main>
    );
  const place = places.find(
    (p) => p.name === trip.name && p.state === trip.state,
  );
  const story = place && stories[storyFor(place.name)];
  const photo = story ? "/" + story.hero + ".webp" : place?.image || "/9.webp";
  const template = itineraryFor(place);
  const items = trip.days[day];
  const route = template && dayRoute(place.name, template, items);
  const costs = trip.budget !== null;
  return (
    <main
      className="sharedTrip"
      style={{
        "--photo": "url(" + photo + ")",
        "--tone": story?.tone || "#0a282b",
        "--accent": story?.accent || "#b1e8d4",
      }}
    >
      <header>
        <a href="/">Wanderly</a>
        <div>
          <span>Shared itinerary · Read only</span>
          <h1>{trip.name}</h1>
          <div>
            {trip.days.length} {trip.days.length === 1 ? "day" : "days"} ·{" "}
            {trip.people} traveller{trip.people === 1 ? "" : "s"}
            {trip.start && " · " + trip.start}
          </div>
        </div>
      </header>
      <section>
        {costs && (
          <div className="sharedTotals">
            <b>
              {currency(
                trip.days.reduce((sum, items) => sum + total(items), 0),
              )}{" "}
              planned
            </b>
            <span>{currency(trip.budget)} budget</span>
          </div>
        )}
        <nav aria-label="Itinerary days">
          {trip.days.map((_, i) => (
            <button key={i} aria-pressed={day === i} onClick={() => select(i)}>
              Day {i + 1}
            </button>
          ))}
        </nav>
        <div className="sharedTotals">
          <h2>{trip.start ? format(trip.start, day) : "Day " + (day + 1)}</h2>
          {costs && <strong>{currency(total(items))}</strong>}
        </div>
        {route?.points.length > 0 && (
          <div className="dailyDay">
            <DayMap
              destination={trip.name}
              locations={template.stops}
              ids={route.points.map((stop) => stop.index).join(",")}
            />
            <small>
              {route.minutes} min estimated between mapped stops · Lines show
              visit order · <a href="https://project-osrm.org/">OSRM</a>
            </small>
          </div>
        )}
        {!items.length && <p>No activities planned for this day.</p>}
        {items.map((item, i) => {
          const leg = route?.legs[i];
          return (
            <div className="sharedItem" key={i}>
              {leg?.travel > 0 && (
                <small>
                  ↓ {leg.travel} min {leg.mode}
                </small>
              )}
              <div className="sharedTotals">
                <span>
                  {leg?.number && leg.number + ". "}
                  {item.name}
                </span>
                {costs && <b>{currency(item.cost)}</b>}
              </div>
            </div>
          );
        })}
        <a className="primary" href={story ? destinationPath(place.name) : "/"}>
          {story ? "Explore " + trip.name : "Explore India"}
        </a>
      </section>
    </main>
  );
}
