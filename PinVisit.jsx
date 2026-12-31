import { useState } from "react";
import photos from "./pinPhotos.json";
import visitorGuide from "./pinVisits.json";
import { format } from "./tripFormat";
import { stops } from "./stopData";
import { places } from "./places";

const visits = {
  "Agra Fort": [
    "₹50 Indian · ₹600 standard foreign",
    "Sunrise to sunset",
    "https://asi.nic.in/pages/WorldHeritageAgraFort",
  ],
  "Konark Sun Temple": [
    "₹40 Indian · ₹600 standard foreign",
    "Sunrise to sunset",
    "https://asi.nic.in/pages/WorldHeritageKonarak",
  ],
  "India Gate": [
    "Free",
    "Daily · some areas close after dark",
    "https://delhitourism.gov.in/dt/explore_the_city/india_gate.html",
  ],
  "Lodhi Garden": [
    "Free",
    "Morning to evening",
    "https://delhitourism.gov.in/tourist_place/lodi_tomb.html",
  ],
  "Chapora Fort": [
    "Free",
    "9:30 am–6 pm",
    "https://www.makemytrip.com/tripideas/attractions/chapora-fort/",
  ],
  "Basilica of Bom Jesus": [
    "Free",
    "9 am–6:30 pm · Sunday from 10:30 am",
    "https://www.incredibleindia.gov.in/en/goa/goa/basilica-of-bom-jesus",
  ],
  "Marine Drive at dusk": [
    "Free promenade access",
    "Sunrise to sunset for sightseeing",
    "https://www.incredibleindia.gov.in/en/maharashtra/mumbai/marine-drive",
  ],
  "Gateway of India": [
    "Free · ferry tickets separate",
    "Throughout the day",
    "https://www.incredibleindia.gov.in/en/maharashtra/mumbai/the-gateway-of-india",
  ],
  "New Delhi|Jama Masjid": [
    "Free entry",
    "7 am–noon and 1:30–6:30 pm · closed during prayers",
    "https://delhitourism.gov.in/pdf/Small-walk.pdf#page=6",
  ],
  "Tea Museum": [
    "₹125 adult · ₹40 child",
    "Tue–Sun · 9 am–5 pm",
    "https://en.wikivoyage.org/wiki/Munnar",
  ],
  "Van Vihar": [
    "₹25 on foot for Indian visitors · ₹50 for foreign visitors",
    "Sat–Thu · 6:30 am–6 pm in winter, extended hours in warmer months",
    "https://www.vanviharnationalpark.org/public/tourist/timing",
    "https://www.vanviharnationalpark.org/public/tourist/gate-charges",
  ],
  "Tribal Museum": [
    "₹20 Indian · ₹400 foreign (age 10+)",
    "Tue–Sun · noon–8 pm, except national holidays",
    "https://mptribalmuseum.com/english/",
  ],
  "Sanchi Stupa": [
    "₹40 Indian · ₹600 standard foreign",
    "Sunrise to sunset",
    "https://asi.nic.in/pages/WorldHeritageBuddhistMonumentsatSanchi",
  ],
  "Taj Mahal": [
    "₹50 Indian · ₹1,100 standard foreign · mausoleum ₹200 extra",
    "Sat–Thu · 30 min before sunrise to 30 min before sunset",
    "https://tajmahal.gov.in/visiting-hours.aspx",
  ],
  "Qutub Minar": [
    "Indian tickets ₹35 online or ₹50 at the gate",
    "Sunrise to 8 pm",
    "https://delhitourism.gov.in/tourist_place/qutab_minar.html",
  ],
  "Red Fort": [
    "Indian tickets ₹35 online or ₹50 at the gate",
    "Tue–Sun · sunrise to 9 pm",
    "https://www.asi.nic.in/pages/WorldHeritageRedFort",
  ],
  "Humayun’s Tomb": [
    "₹35 Indian · ₹550 foreign",
    "Sunrise to 7:30 pm",
    "https://www.delhitourism.gov.in/dt/explore_the_city/humayuns_tomb.html",
  ],
  "Dilli Haat INA": [
    "₹20 adult · ₹10 child",
    "11 am–8 pm",
    "https://www.delhitourism.gov.in/tourist_place/dilli_haat_INA.html",
  ],
};

const sourceNotes = {
  unconfirmed: "Fee and hours unconfirmed",
  both: "Official fee and hours",
  hours: "Official hours · fee unconfirmed",
  opening: "Official opening time · fee and closing time unconfirmed",
  fee: "Official charges · hours unconfirmed",
  gazette:
    "Government-listed hours · check current rates against the 2021 tariff",
  permit: "Official island permit charges · no site schedule verified",
  regionalPermit:
    "Official regional permit rates · site fee and hours unconfirmed",
  ticketRequired: "Official ticket requirement · fee and hours unconfirmed",
  publishedFee: "Published tariff · confirm current charges before visiting",
  service: "Official service time · visitor hours and admission unconfirmed",
  scopedHours:
    "Official activity or area schedule · site-specific hours and prices unconfirmed",
  approx: "Approximate visitor information from Rajasthan Tourism",
  estimatedFee: "Official hours · estimated fee listed by the tourism board",
  suggested: "Tourism board recommendation · fee and gate hours unconfirmed",
  historical:
    "Ministry of Culture directory · current price and hours unconfirmed",
  masterPlan: "Fees and hours listed in the tourism master plan",
  access: "No confirmed admission or timetable",
  accessHours:
    "Official access restriction · exact gate hours and fees unconfirmed",
  boat: "Official boathouse hours and boat fares · beach admission and hours unconfirmed",
};

export default function PinVisit({ pin, trips, onAdd }) {
  const { stop, place, landmark } = pin;
  const key = pin.key || (landmark ? "" : place.name) + "|" + stop.name;
  const [failed, setFailed] = useState(null);
  const photo = failed !== key && photos[key];
  const credit = photo?.[2];
  const hill = place.name === "Mussoorie" && stops[stop.index];
  const guide = visitorGuide[key];
  const visit = visits[key] || visits[stop.name];
  const [fee, hours, source] = guide ||
    visit || [hill?.fee, hill?.hours, hill?.source];
  const prices = guide?.[4] || visit?.[3];
  const note = sourceNotes[guide?.[3]];
  const match = trips.find((t) =>
    place.local
      ? t.guide?.name === place.name && t.guide?.state === place.state
      : String(t.dest) === String(place.id),
  );
  const [tripId, pick] = useState(String(match?.id ?? ""));
  const trip = trips.find((t) => String(t.id) === tripId);
  const [day, setDay] = useState(1);
  const exists = trip?.items.some(
    (item) => item.name === stop.name && Number(item.day) === day,
  );
  return (
    <>
      <figure className="visitPhoto">
        <img
          src={photo ? photo[0] : place.image}
          alt={
            !photo
              ? place.name
              : credit?.satellite
                ? "Satellite view centered on the " + stop.name + " pin"
                : credit?.caption ||
                  (credit?.source && credit.author
                    ? photo[1]
                    : pin.title || stop.name)
          }
          referrerPolicy="no-referrer"
          onError={() => setFailed(key)}
        />
        <figcaption className="sourceNote">
          <details>
            <summary>
              {!photo
                ? "Destination preview"
                : credit?.satellite
                  ? "Satellite image credits"
                  : "Photo credits"}
            </summary>
            <div>
              {photo ? (
                <>
                  {credit?.satellite && (
                    <strong>
                      Satellite view · 10 m/pixel
                      <br />
                    </strong>
                  )}
                  {!credit?.satellite &&
                    (credit?.caption || (credit?.source && credit.author)) && (
                      <span>{credit.caption || photo[1]} · </span>
                    )}
                  <a
                    href={
                      credit?.source ||
                      (photo[0].includes("/commons/")
                        ? "https://commons.wikimedia.org/wiki/File:"
                        : "https://en.wikipedia.org/wiki/File:") +
                        encodeURIComponent(photo[1])
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    {credit?.author ||
                      (credit?.source ? photo[1] : "Photo credits")}
                  </a>
                  {credit?.license && (
                    <>
                      {" "}
                      ·{" "}
                      {credit.terms ? (
                        <a href={credit.terms} target="_blank" rel="noreferrer">
                          {credit.license}
                        </a>
                      ) : (
                        credit.license
                      )}
                    </>
                  )}
                </>
              ) : (
                place.name + " · Destination preview"
              )}
            </div>
          </details>
        </figcaption>
      </figure>
      <h3>{pin.title || stop.name}</h3>
      <div>
        {landmark || place.local ? place.state : place.name} · {pin.area}
        {(place.local || pin.season) && (
          <small className="gemCoordinates">
            {stop.lat}° N, {stop.lng}° E
          </small>
        )}
      </div>
      {pin.adventure && (
        <div className="adventureAccess">
          <strong>{pin.adventure.kind} · Visitor access</strong>
          <p>{pin.adventure.access}</p>
          {pin.adventure.source && pin.adventure.source !== source && (
            <a href={pin.adventure.source} target="_blank" rel="noreferrer">
              Access information ↗
            </a>
          )}
        </div>
      )}
      <dl className="visitFacts">
        <dt>Entry fee</dt>
        <dd>{fee || "Fee unconfirmed"}</dd>
        <dt>Opening hours</dt>
        <dd>{hours || "Hours unconfirmed"}</dd>
        <dt>Best time to visit</dt>
        <dd>
          {pin.season ||
            (place.local
              ? place.season
              : place.season + " · " + place.name + " season")}
        </dd>
      </dl>
      {guide && (
        <small className="visitNote">
          {note || "Planning estimates · fee and hours unverified"}. Local time
          and Indian adult rates unless stated.
        </small>
      )}
      {source && (
        <div className="visitSources">
          <a href={source} target="_blank" rel="noreferrer">
            Visitor information ↗
          </a>
          {prices && (
            <a href={prices} target="_blank" rel="noreferrer">
              {guide?.[3] === "scopedHours"
                ? "Ticket information"
                : "Ticket prices"}{" "}
              ↗
            </a>
          )}
        </div>
      )}
      <form
        className="pinTrip"
        onSubmit={(e) => {
          e.preventDefault();
          onAdd(pin, trip, day);
        }}
      >
        <label>
          Trip
          <select
            aria-label="Trip"
            value={tripId}
            onChange={(e) => {
              pick(e.target.value);
              setDay(1);
            }}
          >
            <option value="">New trip to {place.name}</option>
            {trips.map((t, i) => (
              <option key={t.id} value={t.id}>
                {t.guide?.name || places[t.dest]?.name} ·{" "}
                {t.start || "Flexible dates"} · {t.days} days (#{i + 1})
              </option>
            ))}
          </select>
        </label>
        <label>
          Day
          {trip ? (
            <select
              aria-label="Day"
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
            >
              {Array.from({ length: Number(trip.days) }, (_, i) => (
                <option key={i} value={i + 1}>
                  Day {i + 1}
                  {trip.start ? " · " + format(trip.start, i) : ""}
                </option>
              ))}
            </select>
          ) : (
            <input
              aria-label="Day"
              type="number"
              required
              min="1"
              max="365"
              value={day}
              onChange={(e) =>
                setDay(e.target.value === "" ? "" : Number(e.target.value))
              }
            />
          )}
        </label>
        <button className="primary">
          {exists ? "Already added · View day " + day : "Add to my trip"}
        </button>
      </form>
    </>
  );
}
