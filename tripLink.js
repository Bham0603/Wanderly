// Share only the fields needed by the read-only itinerary.
export function tripLink(trip, place, includeCosts) {
  const snapshot = {
    version: 1,
    name: place.name,
    state: place.state,
    days: Number(trip.days),
    start: trip.start || "",
    people: Number(trip.people),
    budget: includeCosts ? Number(trip.budget) : null,
    items: trip.items.filter((item) => !item.expense).map(({ day, name, cost }) =>
      includeCosts ? [day, name, cost] : [day, name],
    ),
  };
  const url = new URL("/trip", location.origin);
  url.hash = encodeURIComponent(JSON.stringify(snapshot));
  return url.href;
}

const amount = (value) => Number.isFinite(value) && value >= 0;
const count = (value) => Number.isInteger(value) && value > 0;
export function readTrip(hash) {
  try {
    const trip = JSON.parse(decodeURIComponent(hash.slice(1)));
    if (
      trip.version !== 1 ||
      !count(trip.days) ||
      trip.days > 365 ||
      !count(trip.people) ||
      typeof trip.name !== "string" ||
      !trip.name ||
      typeof trip.state !== "string" ||
      typeof trip.start !== "string" ||
      (trip.start &&
        (!/^\d{4}-\d{2}-\d{2}$/.test(trip.start) ||
          !Number.isFinite(Date.parse(trip.start)))) ||
      (trip.budget !== null && !amount(trip.budget)) ||
      !Array.isArray(trip.items)
    )
      return null;
    const days = Array.from({ length: trip.days }, () => []);
    for (const row of trip.items) {
      if (!Array.isArray(row)) return null;
      const [day, name, cost] = row;
      if (
        !count(day) ||
        day > trip.days ||
        typeof name !== "string" ||
        (trip.budget !== null && !amount(cost))
      )
        return null;
      days[day - 1].push({ name, cost: trip.budget === null ? 0 : cost });
    }
    return { ...trip, days };
  } catch {
    return null;
  }
}
