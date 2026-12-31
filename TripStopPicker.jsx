import { useMemo, useState } from "react";
import { Check, Plus, Search, X } from "lucide-react";
import { entries, clean } from "./Discovery";
import { highlights } from "./highlights";

export default function TripStopPicker({ place, selected, toggle }) {
  const [query, setQuery] = useState("");
  const options = useMemo(() => {
    const guide = new Map(entries(place).map(([tag, name]) => [name, tag]));
    const choices = new Map();
    for (const { stop, tags } of highlights([place])) {
      const subject = tags.find((tag) => tag !== "Tourist places");
      choices.set(stop.name, subject || guide.get(stop.name) || "Visit");
    }
    for (const [name, tag] of guide)
      if (!choices.has(name)) choices.set(name, tag);
    return [...choices];
  }, [place]);
  const term = clean(query);
  const visible = options.filter(([name, tag]) =>
    clean(`${name} ${tag}`).includes(term),
  );

  return (
    <section className="tripStopPicker" aria-labelledby="trip-stops-title">
      <div className="row">
        <h3 id="trip-stops-title">Places to visit</h3>
        <span className="tripCartCount" role="status">
          {selected.length} selected
        </span>
      </div>
      {selected.length > 0 && (
        <ul className="tripCart" aria-label="Selected places">
          {selected.map((name) => (
            <li key={name}>
              <button
                type="button"
                aria-label={`Remove ${name} from cart`}
                onClick={() => toggle(name)}
              >
                {name} <X aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {options.length > 0 ? (
        <>
          <div className="tripStopSearch">
            <Search aria-hidden="true" />
            <input
              type="search"
              aria-label="Filter places to visit"
              placeholder="Find a place or activity"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
            />
          </div>
          {visible.length > 0 ? (
            <ul className="tripStopList" aria-label="Available places">
              {visible.map(([name, tag]) => {
                const added = selected.includes(name);
                return (
                  <li key={name}>
                    <button
                      type="button"
                      aria-label={name}
                      aria-pressed={added}
                      onClick={() => toggle(name)}
                    >
                      <span>
                        {name}
                        <small>{tag}</small>
                      </span>
                      {added ? (
                        <Check aria-hidden="true" />
                      ) : (
                        <Plus aria-hidden="true" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <small>No places match that search.</small>
          )}
        </>
      ) : (
        <small>You can add your own stops after creating the itinerary.</small>
      )}
    </section>
  );
}
