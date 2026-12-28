import Lenis from "lenis";
import { useEffect, useRef } from "react";
export function motionPreference() {
  return matchMedia("(prefers-reduced-motion: reduce)");
}

export function useStoryMotion(root, name) {
  useEffect(() => {
    const node = root.current,
      media = motionPreference();
    const layers = [...node.querySelectorAll("[data-shift]:not(.departing *)")];
    let frame = 0,
      metrics = [];
    function measure() {
      metrics = layers.map((el) => {
        let top = 0;
        for (let layer = el; layer; layer = layer.offsetParent)
          top += layer.offsetTop;
        return {
          el,
          top,
          height: el.offsetHeight,
          rate: Number(el.dataset.shift),
        };
      });
      schedule();
    }
    function paint() {
      frame = 0;
      const y = window.scrollY,
        h = window.innerHeight;
      for (const { el, top, height, rate } of metrics) {
        const delta = el.classList.contains("lettering")
          ? y
          : y + h / 2 - top - height / 2;
        const offset = media.matches
          ? 0
          : Math.max(-h, Math.min(h, delta)) * rate;
        el.style.transform = "translate3d(0," + offset.toFixed(1) + "px,0)";
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const observer = new ResizeObserver(measure);
    const reveal = new IntersectionObserver(
      (items) =>
        items.forEach((item) =>
          item.target.classList.toggle("inview", item.isIntersecting),
        ),
      { threshold: 0.12 },
    );
    node.querySelectorAll(".revealtext").forEach((el) => reveal.observe(el));
    observer.observe(node);
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    media.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reveal.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      media.removeEventListener("change", measure);
    };
  }, [root, name]);
}

export function useSmoothScroll(blocked) {
  const active = useRef(null);
  useEffect(() => {
    if (blocked) return;
    const media = motionPreference(),
      pointer = matchMedia("(pointer:fine)");
    let engine;
    function reset() {
      engine?.destroy();
      active.current = engine =
        pointer.matches && !media.matches
          ? new Lenis({
              autoRaf: true,
              lerp: 0.115,
              smoothWheel: true,
              syncTouch: false,
              prevent: (el) =>
                el.matches?.(
                  "dialog,select,.where,.filters,[data-native-scroll]",
                ),
            })
          : null;
    }
    reset();
    pointer.addEventListener("change", reset);
    media.addEventListener("change", reset);
    return () => {
      pointer.removeEventListener("change", reset);
      media.removeEventListener("change", reset);
      engine?.destroy();
      active.current = null;
    };
  }, [blocked]);
  return active;
}
