import React, { useRef, useState, useEffect } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  Plus,
  Pause,
  Play,
  Wind,
} from "lucide-react";
import { stories, storyNames, storyFor } from "./stories";
import { places } from "./places";
import { useStoryMotion, useSmoothScroll } from "./motion";
import "@fontsource/italiana/latin-400.css";
import "./desert.css";
import "./journeys.css";

function Atmosphere({ scene }) {
  if (scene === "mist")
    return (
      <div className="fogbanks" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    );
  if (scene === "coast")
    return (
      <div className="ocean" aria-hidden="true">
        <svg viewBox="0 0 1248 621" preserveAspectRatio="none">
          <defs>
            <linearGradient id="foam">
              <stop stopColor="#fff" stopOpacity="0" />
              <stop offset=".35" stopColor="white" />
              <stop offset=".8" stopColor="#fee1ad" />
              <stop offset="1" stopColor="white" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d="M-10 609 Q140 610 256 585 T500 546 Q680 518 792 500 T1080 449 Q1210 405 1280 393"
              fill="none"
              stroke="url(#foam)"
              strokeWidth="4"
              style={{ animationDelay: -i * 2 + "s" }}
            />
          ))}
        </svg>
        {Array.from({ length: 40 }, (_, i) => (
          <i
            key={i}
            style={{
              left: 68 + Math.sin(i * 12) * (1 + i / 7) + "%",
              top: 61 + ((i * 13) % 22) * 0.74 + "%",
              animationDelay: -i * 0.28 + "s",
            }}
          />
        ))}
      </div>
    );
  if (scene === "snow" || scene === "tea") {
    const flakes = scene === "snow";
    return (
      <div className={flakes ? "flurry" : "tealeaves"} aria-hidden="true">
        {Array.from({ length: flakes ? 72 : 11 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 43.736) % 112) - 8 + "%",
              width: (flakes ? 2 + (i % 5) : 9 + (i % 4) * 4) + "px",
              animationDuration: (flakes ? 8 + (i % 8) : 16 + (i % 9)) + "s",
              animationDelay: -((i * 7.23) % 23) + "s",
              "--wind": (i % 2 === 0 ? 1 : -1) * (3 + (i % 9)) + "vw",
            }}
          />
        ))}
      </div>
    );
  }
  if (scene !== "thar")
    return (
      <div className="firelights" aria-hidden="true">
        {Array.from({ length: 22 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 47) % 100) + "%",
              top: 56 + ((i * 17) % 38) + "%",
              animationDelay: -i * 1.74 + "s",
              animationDuration: 7 + (i % 6) + "s",
            }}
          />
        ))}
      </div>
    );
  return null;
}

function Landscape({ name, leaving, switched, onDetails }) {
  const story = stories[name];
  return (
    <div
      className={[
        "scene",
        story.hero,
        switched ? "arriving" : "",
        leaving ? "departing" : "",
      ].join(" ")}
      inert={leaving}
      aria-hidden={leaving}
      style={{
        "--earth": story.tone,
        "--landscape": "url(/" + story.hero + ".webp)",
      }}
    >
      <div className="horizon" aria-hidden="true" />
      <div className="lettering" data-shift=".74">
        <div className="deserttitle">
          <span>{story.badge}</span>
          <h1>{name}</h1>
        </div>
      </div>
      <div className="horizon sand" aria-hidden="true" />
      <Atmosphere scene={story.hero} />
      <button className="introcopy" onClick={onDetails}>
        {story.intro[0]}
        <br />
        {story.intro[1]} <ArrowUpRight />
      </button>
    </div>
  );
}

const pauseKey = "wanderly.autoplayPaused";

function useRotation(blocked) {
  const [manual, setManual] = useState(
    () => sessionStorage.getItem(pauseKey) === "yes",
  );
  const [waiting, setWaiting] = useState(
    () => window.scrollY !== 0 || document.hidden || blocked,
  );
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const timer = useRef();
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setReduced(media.matches);
    media.addEventListener("change", preference);
    return () => media.removeEventListener("change", preference);
  }, []);

  useEffect(() => {
    if (manual || reduced) return;
    function waitForIdle(event) {
      if (event?.type === "pointermove" && !timer.current) return;
      if (
        event &&
        event.type !== "wheel" &&
        event.target.closest?.(".rotationToggle")
      )
        return;
      clearTimeout(timer.current);
      timer.current = null;
      setWaiting(true);
      if (blocked || document.hidden || window.scrollY !== 0) return;
      timer.current = setTimeout(() => {
        timer.current = null;
        if (
          !document.hidden &&
          window.scrollY === 0 &&
          !document.querySelector(".floating.expanded")
        )
          setWaiting(false);
      }, 5000);
    }
    if (blocked || waiting || window.scrollY !== 0) waitForIdle();
    const events = [
      "pointerdown",
      "pointermove",
      "pointerup",
      "keydown",
      "focusin",
      "wheel",
      "scroll",
      "click",
      "change",
      "visibilitychange",
    ];
    for (const event of events)
      window.addEventListener(event, waitForIdle, {
        capture: true,
        passive: true,
      });
    return () => {
      clearTimeout(timer.current);
      timer.current = null;
      for (const event of events)
        window.removeEventListener(event, waitForIdle, true);
    };
  }, [blocked, manual, reduced, waiting]);

  const running = !manual && !waiting && !blocked && !reduced;
  function toggleRotation() {
    clearTimeout(timer.current);
    timer.current = null;
    if (running) sessionStorage.setItem(pauseKey, "yes");
    else sessionStorage.removeItem(pauseKey);
    setManual(running);
    setWaiting(false);
  }
  return { running, toggleRotation };
}

export default function Journey({
  name,
  selectStory,
  advanceStory,
  details,
  plan,
  blocked,
}) {
  const city = places.find((p) => storyFor(p.name) === name),
    story = stories[name],
    index = storyNames.indexOf(name);
  const root = useRef(),
    [paused, pause] = useState(false);
  const scroller = useSmoothScroll(blocked);
  const { running, toggleRotation } = useRotation(blocked);

  useStoryMotion(root, name);
  const [transition, setTransition] = useState({
    current: name,
    direction: 1,
    sequence: 0,
  });
  if (transition.current !== name) {
    const step =
      (index - storyNames.indexOf(transition.current) + storyNames.length) %
      storyNames.length;
    setTransition({
      current: name,
      previous: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? null
        : transition.current,
      direction: step > storyNames.length / 2 ? -1 : 1,
      sequence: transition.sequence + 1,
    });
  }
  useEffect(() => {
    if (!transition.previous) return;
    const timer = setTimeout(
      () => setTransition((t) => ({ ...t, previous: null })),
      960,
    );
    return () => clearTimeout(timer);
  }, [transition]);
  useEffect(() => {
    if (navigator.connection?.saveData) return;
    for (const step of [1, -1]) {
      const destination =
        storyNames[(index + step + storyNames.length) % storyNames.length];
      const image = new Image();
      image.fetchPriority = "low";
      image.src = "/" + stories[destination].hero + ".webp";
    }
  }, [index]);
  function stepStory(direction) {
    selectStory(
      storyNames[(index + direction + storyNames.length) % storyNames.length],
    );
  }
  const startTouch = useRef(null);
  function beginSwipe(e) {
    const touch = e.touches[0];
    startTouch.current =
      !blocked &&
      e.touches.length === 1 &&
      !e.target.closest(".storycontrols") &&
      touch.clientX > 20 &&
      touch.clientX < innerWidth - 20
        ? touch
        : null;
  }
  function endSwipe(e) {
    const start = startTouch.current;
    startTouch.current = null;
    if (!start || blocked || e.touches.length) return;
    const end = e.changedTouches[0],
      dx = end.clientX - start.clientX,
      dy = end.clientY - start.clientY;
    if (
      Math.abs(dx) >= Math.min(innerWidth * 0.15, 85) &&
      Math.abs(dx) > Math.abs(dy) * 1.6
    )
      stepStory(dx < 0 ? 1 : -1);
  }
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) =>
      root.current?.classList.toggle("still", !e.isIntersecting),
    );
    observer.observe(root.current.querySelector(".opening"));
    return () => observer.disconnect();
  }, []);
  function scrollToCards() {
    const cards = root.current.querySelector(".duo");
    if (scroller.current) {
      scroller.current.scrollTo(cards, {
        offset: (cards.offsetHeight - window.innerHeight) / 2,
      });
      return;
    }
    cards.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  const original = name === "Jaisalmer";
  return (
    <div
      className={"desert " + story.hero + (paused || blocked ? " stopped" : "")}
      style={{
        "--earth": story.tone,
        "--accent": story.accent,
        "--direction": transition.direction,
        "--backdrop": "url(/" + story.passage + ".webp)",
      }}
      ref={root}
    >
      <section
        className="opening"
        aria-label="Featured journey"
        onTouchStart={beginSwipe}
        onTouchEnd={endSwipe}
        onTouchCancel={() => {
          startTouch.current = null;
        }}
      >
        <span
          className="journeyAnnouncement"
          aria-live={running ? "off" : "polite"}
        >
          {name}
        </span>
        <div className="sceneStack">
          {[name, transition.previous]
            .filter(Boolean)
            .map((destination, layer) => (
              <Landscape
                key={transition.sequence - layer}
                name={destination}
                leaving={destination !== name}
                switched={transition.sequence > layer}
                onDetails={() => details(city)}
              />
            ))}
        </div>
        <div className="storycontrols">
          <div className="journeyPicker">
            <label>
              <span>Journeys</span>
              <ChevronDown />
              <select
                aria-label="Choose a journey"
                value={name}
                onChange={(e) => selectStory(e.target.value)}
              >
                {storyNames.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <button
              className="rotationToggle"
              aria-label={running ? "Pause autoplay" : "Resume autoplay"}
              onClick={toggleRotation}
            >
              {running ? <Pause /> : <Play />}
              <span className="rotationTrack" aria-hidden="true">
                <span
                  key={name}
                  style={{ animationPlayState: running ? "running" : "paused" }}
                  onAnimationEnd={() => {
                    if (running && !document.hidden)
                      advanceStory(storyNames[(index + 1) % storyNames.length]);
                  }}
                />
              </span>
            </button>
          </div>
          <button
            className="readon"
            aria-label={
              original ? "Explore the desert" : "Explore " + name + " story"
            }
            onClick={scrollToCards}
          >
            <ArrowDown />
          </button>
          <div>
            {!original && (
              <button
                className="weatherpause"
                title={paused ? "Resume scenery" : "Pause scenery"}
                aria-pressed={paused}
                aria-label={paused ? "Resume scenery" : "Pause scenery"}
                onClick={() => pause(!paused)}
              >
                <Wind />
              </button>
            )}
            <button aria-label="Previous journey" onClick={() => stepStory(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Next journey" onClick={() => stepStory(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </section>
      <div className="passage">
        <div className="walker" aria-hidden="true" />
        <div className="duo">
          {story.cards.map(([kicker, title, image, activity], i) => (
            <button
              key={title}
              className="postcard"
              data-shift={i ? "-.15" : ".13"}
              onClick={() =>
                activity ? plan(city, [activity]) : details(city)
              }
            >
              <img src={"/" + image + ".webp"} alt="" loading="lazy" />
              <span>{kicker}</span>
              <b>{title}</b>
              {activity ? <Plus /> : <ArrowUpRight />}
            </button>
          ))}
        </div>
      </div>
      <section className="fieldguide">
        <div className="desertrow revealtext">
          <h2>
            {story.heading[0]}
            <br />
            {story.heading[1]}
          </h2>
          <div className="desertlinks">
            {story.stops.map((stop) => (
              <button key={stop} onClick={() => plan(city, [stop])}>
                <span>{stop}</span>
                <Plus />
              </button>
            ))}
            <button className="readguide" onClick={() => details(city)}>
              {name === "Mussoorie" ? "Open map & route" : "Explore the guide"}
              <ArrowUpRight />
            </button>
          </div>
        </div>
        {original ? (
          <div className="camel" data-shift="-.09">
            <img
              loading="lazy"
              src="/camel.webp"
              width="1774"
              height="887"
              alt="A camel with a colourful embroidered saddle on the sand"
            />
          </div>
        ) : (
          <div className="panoscroll">
            <img
              data-shift=".14"
              loading="lazy"
              src={"/" + story.panorama + ".webp"}
              alt=""
            />
          </div>
        )}
      </section>
      <section className="season">
        <div
          className={
            story.plant || original ? "botanical" : "botanical windowPhoto"
          }
          data-shift=".12"
        >
          <img
            loading="lazy"
            src={
              "/" +
              (story.plant || (original ? "cactus" : story.hero)) +
              ".webp"
            }
            width="1024"
            height={original ? 1536 : 1024}
            alt=""
          />
        </div>
        <div className="weather revealtext">
          <h2>When to go</h2>
          <div>
            <p>{story.season}</p>
            <p>{story.tip}</p>
          </div>
          <button onClick={() => plan(city, story.stops)}>
            Plan this journey <ArrowUpRight />
          </button>
        </div>
      </section>
    </div>
  );
}
