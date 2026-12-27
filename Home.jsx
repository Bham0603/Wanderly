import React, { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Search,
  ChevronDown,
  Pause,
  Play,
  Menu,
  X,
  MapPin,
  Minus,
  Plus,
  CalendarDays,
  Users,
} from "lucide-react";
import { places } from "./places";
import { nearby, localGuide, match, clean, More } from "./Discovery";

const otherScenes = [
  [4, "Discover the city of lakes", "60%", "65%", "scene-1"],
  [2, "Head into the Himalayas", "58%", "65%", "manali-view"],
  [5, "Drift along the backwaters", "59%", "65%", "alleppey-view"],
  [9, "Explore the tea hills", "64%", "72%", "9"],
];

export function Navigation({ tab, tabs, navigate, home, plan, search }) {
  const [menu, toggle] = useState(false);
  const bar = useRef(),
    trigger = useRef();
  useEffect(() => {
    function scroll() {
      bar.current.classList.toggle("glass", scrollY > 44);
    }
    scroll();
    function outside(e) {
      if (!bar.current.contains(e.target)) toggle(false);
    }
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [tab]);
  function go(name) {
    toggle(false);
    navigate(name);
  }
  return (
    <header
      ref={bar}
      className={"floating " + (menu ? "expanded" : "")}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          toggle(false);
          trigger.current.focus();
        }
      }}
    >
      <button
        className="wordmark"
        onClick={() => {
          toggle(false);
          home();
        }}
      >
        <svg
          viewBox="0 0 48 42"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="33" cy="9" r="5" stroke="none" />
          <path d="M3 34 18 7l14 26M13 34l9-16M29 22l4-6 11 18H23l-3-5" />
        </svg>
        Wanderly
      </button>
      <nav id="navigation">
        {Object.keys(tabs).map((name) => (
          <button
            key={name}
            aria-current={tab === name ? "page" : undefined}
            onClick={() => go(name)}
          >
            {name}
          </button>
        ))}
      </nav>
      <div className="navend">
        {tab === "Explore" && (
          <button
            className="quicksearch"
            aria-label="Open search"
            onClick={() => {
              toggle(false);
              search();
            }}
          >
            <Search />
          </button>
        )}
        <button
          className="navplan"
          onClick={() => {
            toggle(false);
            plan();
          }}
        >
          Plan a trip
        </button>
        <button
          className="hamburger"
          ref={trigger}
          aria-label={menu ? "Close menu" : "Menu"}
          aria-expanded={menu}
          aria-controls="navigation"
          onClick={() => toggle(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

export function Cinema({ featured, theme, details, search }) {
  const [slide, show] = useState(0);
  const scenes = [
    [featured.id, theme.badge, "50%", "50%", theme.hero],
    ...otherScenes.filter(([id]) => id !== featured.id),
  ];
  const photo = (i) => "/" + scenes[i][4] + ".webp";
  const hero = useRef(),
    touch = useRef(),
    wanted = useRef(slide);
  const [loaded, setLoaded] = useState([slide]);
  const [paused, pause] = useState(false),
    [error, fail] = useState(false);
  const [id, caption] = scenes[slide],
    p = places[id];
  useEffect(() => {
    const el = hero.current,
      media = matchMedia("(prefers-reduced-motion: reduce)");
    let raf;
    function paint() {
      raf = 0;
      const distance = Math.max(
        0,
        Math.min(-el.getBoundingClientRect().top, el.offsetHeight),
      );
      const ratio = distance / el.offsetHeight;
      el.style.setProperty(
        "--offset",
        media.matches ? "0px" : Math.min(105, distance * 0.14) + "px",
      );
      el.style.setProperty("--depth", media.matches ? 0 : ratio);

      el.classList.toggle("away", ratio >= 1 || document.hidden);
    }
    function schedule() {
      if (!raf) raf = requestAnimationFrame(paint);
    }
    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", schedule);
    media.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", schedule);
      media.removeEventListener("change", schedule);
    };
  }, []);
  async function next(step) {
    const target = (wanted.current + step + scenes.length) % scenes.length;
    wanted.current = target;
    const img = new Image();
    img.src = photo(target);
    try {
      await img.decode();
      if (target === wanted.current) {
        setLoaded((old) => (old.includes(target) ? old : [...old, target]));
        fail(false);
        show(target);
      }
    } catch {
      if (target === wanted.current) {
        fail(true);
        wanted.current = slide;
      }
    }
  }
  return (
    <section
      aria-label="Featured destinations"
      className={"cinema " + (paused ? "paused" : "")}
      ref={hero}
      onTouchStart={(e) => (touch.current = e.touches[0])}
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const x = e.changedTouches[0].clientX - touch.current.clientX,
          y = e.changedTouches[0].clientY - touch.current.clientY;
        if (Math.abs(x) > Math.max(48, Math.abs(y) * 1.5)) next(x < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <div className="vista" aria-hidden="true">
        <div className="zoomfilm">
          {scenes.map((s, i) => (
            <div
              className={"frame " + (i === slide ? "lit" : "")}
              style={{
                "--focus": s[2],
                "--portrait": s[3],
                backgroundImage: loaded.includes(i)
                  ? "url(" + photo(i) + ")"
                  : undefined,
              }}
              key={s[0]}
            />
          ))}
          <div className="vapour far" />
          <div className="vapour near" />
        </div>
      </div>
      <div className="headline">
        <h2>
          India,
          <br />
          <em>up close.</em>
        </h2>
        <button className="find" onClick={search}>
          <Search />
          Find a destination
        </button>
      </div>
      <div className="filmfoot">
        <button className="location" onClick={() => details(p)}>
          <i>
            <ArrowUpRight />
          </i>
          <span aria-live="polite" key={slide}>
            {p.name}, {p.state}
            <small>{caption}</small>
          </span>
        </button>
        <button
          className="down"
          aria-label="Explore destinations"
          onClick={() =>
            document.querySelector(".catalog").scrollIntoView({
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
            })
          }
        >
          <ChevronDown />
        </button>
        <div className="filmcontrols">
          <button
            className="motion"
            aria-label={paused ? "Resume clouds" : "Pause clouds"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <span>
            0{slide + 1} / 0{scenes.length}
          </span>
          <div className="progress">
            <b style={{ width: ((slide + 1) * 100) / scenes.length + "%" }} />
          </div>
          <button aria-label="Previous landscape" onClick={() => next(-1)}>
            <ArrowLeft />
          </button>
          <button aria-label="Next landscape" onClick={() => next(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      {error && (
        <button className="retry" onClick={() => next(1)}>
          Image unavailable · Retry
        </button>
      )}
    </section>
  );
}

export function Finder({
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
}) {
  const [cursor, highlight] = useState(-1);
  const input = useRef(),
    list = useRef();
  const [recent] = useState(() =>
    JSON.parse(localStorage.getItem("wanderly.recent") || "[]"),
  );
  const found = places
    .filter((p) => match(p, query))
    .sort(
      (a, b) =>
        Number(b.name.toLowerCase() === clean(query)) -
        Number(a.name.toLowerCase() === clean(query)),
    );
  const options = query.trim()
    ? [...found, ...nearby(query)]
    : [
        ...new Set([
          ...recent.map((i) => places[i]).filter(Boolean),
          places[10],
          places[0],
          places[9],
          places[2],
          places[1],
          places[4],
        ]),
      ].slice(0, 6);
  useEffect(() => {
    input.current.focus();
    input.current.select();
  }, []);
  function visit(p) {
    type(p.name);
    details(p.id == null ? localGuide(p) : p);
  }
  function keys(e) {
    if (!options.length || !["ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const i =
      e.key === "ArrowDown"
        ? (cursor + 1) % options.length
        : cursor <= 0
          ? options.length - 1
          : cursor - 1;
    highlight(i);
    list.current.children[i].scrollIntoView({ block: "nearest" });
  }
  return (
    <form
      className="findform"
      onSubmit={(e) => {
        if (options[cursor]) {
          e.preventDefault();
          visit(options[cursor]);
        } else submit(e);
      }}
    >
      <h2>Find a destination</h2>
      <div className="searchbox">
        <Search />
        <input
          ref={input}
          aria-label="Destination"
          autoComplete="off"
          placeholder="Search destinations"
          type="search"
          onKeyDown={keys}
          value={query}
          onChange={(e) => {
            type(e.target.value);
            highlight(-1);
            list.current.scrollTop = 0;
          }}
        />
      </div>
      <div className="dates">
        <label>
          <CalendarDays />
          Start date
          <input
            type="date"
            value={start}
            onChange={(e) => {
              setStart(e.target.value);
              if (!e.target.value || end < e.target.value) setEnd("");
            }}
          />
        </label>
        <label>
          <CalendarDays />
          End date
          <input
            type="date"
            min={start}
            disabled={!start}
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
        <div>
          <Users />
          Travellers
          <div className="counter">
            <button
              type="button"
              disabled={people <= 1}
              aria-label="Fewer"
              onClick={() => count(people - 1)}
            >
              <Minus />
            </button>
            {people}
            <button
              type="button"
              aria-label="More"
              onClick={() => count(people + 1)}
            >
              <Plus />
            </button>
          </div>
        </div>
      </div>
      <small>
        {query.trim()
          ? "Matching places"
          : recent.length
            ? "Recent and featured"
            : "Featured destinations"}
      </small>
      <div ref={list} className="picks">
        {options.map((p, i) => (
          <button
            className={cursor === i ? "highlight" : ""}
            type="button"
            key={i}
            onClick={() => visit(p)}
          >
            {p.image ? <img src={p.image} alt="" /> : <MapPin />}
            <span>
              {p.name}
              <small>
                {p.state}
                {!p.image ? " · Nearby places" : ""}
              </small>
            </span>
            <ArrowUpRight />
          </button>
        ))}
        {!options.length && (
          <>
            <p>No match for that spelling.</p>
            <button type="button" onClick={() => navigate("India map")}>
              Browse India map <ArrowRight />
            </button>
            <More name={query} />
          </>
        )}
      </div>
      <button className="primary wide">
        Search <ArrowRight />
      </button>
    </form>
  );
}
