<div align="center">

# W A N D E R L Y

### Explore. Experience. Escape.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Explore%20Wanderly-0D9488?style=for-the-badge&logo=vercel&logoColor=white)](https://wanderly-go.vercel.app/?utm_source=chatgpt.com)

**[Visit the live website](https://wanderly-go.vercel.app/?utm_source=chatgpt.com)**

**An immersive travel discovery and itinerary planning experience across India.**

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)

[Overview](#overview) · [Features](#features) · [Tech Stack](#tech-stack) · [Getting Started](#getting-started)

</div>

<img src="public/thar.webp" alt="Jaisalmer landscape" width="100%"/>

**10 cinematic journeys · 36 regions · 18 Mussoorie attractions**

---

## Visual gallery

| Manali | Goa |
|---|---|
| ![Manali landscape](public/snow.webp) | ![Goa landscape](public/coast.webp) |
| **Mussoorie** | **Munnar** |
| ![Mussoorie landscape](public/mist.webp) | ![Munnar landscape](public/tea.webp) |

*Application landscape assets, not UI screenshots.*

## Overview

Wanderly reimagines travel planning as an experience rather than a checklist. It combines cinematic landscapes, destination-specific visual storytelling, interactive maps and practical itinerary tools in one responsive web application.

From the deserts of Jaisalmer to the backwaters of Alleppey, travelers can discover destinations, explore local experiences, save places and turn inspiration into personalized day-by-day journeys.

## Features

| Feature | Experience |
| --- | --- |
| Cinematic discovery | Animated landscapes, parallax effects and immersive destination transitions. |
| Destination stories | Dedicated travel guides with destination-specific scenery and seasonal information. |
| Smart search | Find destinations with keyboard-friendly search and travel date selection. |
| Itinerary planner | Create personalized trips or start with suggested routes, organize activities by day and move activities between days. |
| Interactive maps | Explore mapped activities and daily routes using Leaflet. |
| Budget management | Set a trip budget in INR, record activity costs, mark payments and track remaining funds. |
| Saved destinations | Bookmark favorite places and revisit saved trips after refreshing. |
| Responsive experience | Mobile swipe navigation, desktop layouts, animation controls and reduced-motion support. |

### Detailed capabilities

- **Cinematic journeys:** destination-specific palettes, fog, snow, ocean and city-light effects; autoplay with progress, pause/resume, swipe navigation and shareable destination URLs.
- **India atlas:** interactive SVG map of 36 states and union territories, region dropdown, keyboard controls and regional discovery.
- **Smart discovery:** search by state, town, activity or destination; supported aliases and common misspellings; category filters, nearby indexed landmarks within 50 km and Google Maps links.
- **Mussoorie explorer:** 18 attractions, interactive pins, expandable map, category filters, Town & Landour, Western Hills and Dhanaulti presets, departure times and daily route editing.
- **Trip planner:** optional start date, 1–365 days, traveller count, suggested three-day routes where available, custom activities, day reassignment and mapped route estimates.
- **Budget:** INR budget, planned versus paid expenses, visual meter, per-person costs, food and transport allowances and over-budget indicators.
- **Personal collection:** favorites, recently viewed destinations, resume/edit/delete trips and browser localStorage persistence.
- **Accessibility:** responsive layouts, keyboard navigation, native dialogs, reduced-motion support and animation controls.

## Screenshots

Run the development server and then `node capture-wanderly.mjs` to capture genuine UI screenshots in `docs/screenshots/`.

<!-- Enable after screenshots are committed:
| Homepage | India atlas |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Atlas](docs/screenshots/india-atlas.png) |
| ![Mussoorie map](docs/screenshots/mussoorie-map.png) | ![Itinerary](docs/screenshots/itinerary.png) |
| ![Search](docs/screenshots/search.png) | ![Trips](docs/screenshots/my-trips.png) |
<img src="docs/screenshots/mobile.png" width="260" alt="Mobile interface"/>
-->

## Explore India

Discover journeys across **Jaisalmer, Mussoorie, Manali, Goa, Munnar, Delhi, Jaipur, Varanasi, Mumbai and Alleppey**, along with additional landscapes such as Udaipur.

## How it works

```mermaid
flowchart LR
    A[Discover destinations] --> B[Explore travel stories]
    B --> C[Choose dates and budget]
    C --> D[Create itinerary]
    D --> E[Explore maps and activities]
    E --> F[Track expenses and save trip]
```

## Tech Stack

| Technology | Purpose |
| --- | --- |
| Next.js | Application framework and destination routing |
| React | Interactive UI and application state |
| JavaScript | Application logic |
| Leaflet | Interactive geographic maps |
| Lenis | Smooth scrolling |
| Lucide React | Interface icons |
| Fontsource | DM Sans, Italiana and Playfair Display typography |
| Playwright | Browser-based end-to-end testing |
| Prettier | Code formatting |

## Getting Started

### Prerequisites

- Node.js 20.9 or newer (use a version compatible with the installed Next.js release)
- npm
- Google Chrome for the existing browser test scripts

### Installation

```bash
git clone https://github.com/Bham0603/Wanderly.git
cd Wanderly
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### Production build

```bash
npm run build
npm start
```

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server on port 5173 |
| `npm run build` | Generate a production build |
| `npm start` | Start the production server |
| `npm run preview` | Preview the production build |
| `npm test` | Run the browser-based test suite |

## Testing

With the development server running in a separate terminal, execute:

```bash
npm test
```

The repository includes Playwright checks for itinerary creation, saved trips, budget persistence, destination navigation, maps, routes, responsive layouts, scenery animation controls and autoplay behavior.

## Design Philosophy

Wanderly focuses on making travel discovery feel personal and memorable through editorial typography, immersive motion, destination-specific visual effects and practical planning tools. Animation pause controls and reduced-motion support help accommodate different browsing preferences.

## Architecture

```mermaid
flowchart TD
 A[Next.js routes] --> B[Wanderly React UI]
 B --> C[Journey and Home]
 B --> D[Discovery and Atlas]
 B --> E[Itinerary planner]
 D --> F[Local geographic datasets]
 E --> G[Leaflet maps and route data]
 E --> H[Browser localStorage]
 B --> H
```

## Data and limitations

Trips are stored in the current browser. Distances, travel times and allowances are estimates, not live navigation or booking prices. Geographic data credits include [GeoNames](https://www.geonames.org/) and [OpenStreetMap](https://www.openstreetmap.org/copyright).

## Future Roadmap

Potential enhancements include:

- AI-assisted itinerary recommendations
- Live weather and travel information
- Cloud synchronization and user accounts
- Collaborative trip planning
- Multilingual travel guides
- Offline itinerary access

## Contributing

Suggestions and improvements are welcome. Fork the repository, create a feature branch, make your changes and submit a pull request.

## Developer

**Shubham** — [GitHub @Bham0603](https://github.com/Bham0603)

<div align="center">

**Every journey begins with curiosity.**

If you enjoy Wanderly, consider giving the repository a ⭐.

</div>
