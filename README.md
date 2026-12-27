<div align="center">

# W A N D E R L Y

### Explore. Experience. Escape.

**An immersive travel discovery and itinerary planning experience across India.**

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)

[Overview](#overview) · [Features](#features) · [Tech Stack](#tech-stack) · [Getting Started](#getting-started)

</div>

---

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
