"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Site-wide motion: a scroll progress bar, a fade between pages, hero words that rise, heading lines that
// draw, a stagger for the cards that already reveal on scroll, numbers that count up, a slow parallax and
// a light that follows the pointer over cards. It works on markup the server already rendered, adds only
// transform and opacity changes, and does nothing for visitors who ask for reduced motion. Styles are in
// src/styles/motion.css. It renders only the progress bar.
const reducedQuery = "(prefers-reduced-motion: reduce)";

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

// Wraps every word of a heading in a span (keeping any inner tags such as the accent span), so the words
// can rise one after another. The text and the spaces stay exactly as they were.
function splitWords(heading: HTMLElement) {
  if (heading.dataset.mSplit) return;
  heading.dataset.mSplit = "1";
  let n = 0;
  const walk = (node: Node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.ELEMENT_NODE) return walk(child);
      if (child.nodeType !== Node.TEXT_NODE || !child.textContent?.trim()) return;
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) return void frag.append(part);
        const span = document.createElement("span");
        span.className = "m-w";
        span.style.setProperty("--i", String(n++));
        span.textContent = part;
        frag.append(span);
      });
      child.replaceWith(frag);
    });
  };
  walk(heading);
}

function countUp(el: HTMLElement) {
  const match = /^(\D*)(\d+(?:\.\d+)?)(.*)$/.exec(el.textContent?.trim() ?? "");
  if (!match) return;
  const [, prefix, num, suffix] = match;
  const to = Number(num);
  const decimals = num.includes(".") ? num.split(".")[1].length : 0;
  const start = performance.now();
  const step = (now: number) => {
    const p = Math.min((now - start) / 1200, 1);
    el.textContent = `${prefix}${(to * ease(p)).toFixed(decimals)}${suffix}`;
    if (p < 1) requestAnimationFrame(step);
  };
  el.textContent = `${prefix}${(0).toFixed(decimals)}${suffix}`;
  requestAnimationFrame(step);
}

export function SiteMotion() {
  const pathname = usePathname();
  const bar = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // Once: the progress bar, the parallax and the pointer light.
  useEffect(() => {
    if (window.matchMedia(reducedQuery).matches) return;
    document.documentElement.classList.add("m-on");
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current)
        bar.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      document.getElementById("siteHeader")?.toggleAttribute("data-scrolled", window.scrollY > 24);
      // Step lists: a line fills as the list is scrolled through, and each card lights up when reached.
      document.querySelectorAll<HTMLElement>("[data-m-steps]").forEach((list) => {
        const box = list.getBoundingClientRect();
        const reach = window.innerHeight * 0.75;
        const p = Math.min(Math.max((reach - box.top) / box.height, 0), 1);
        list.style.setProperty("--m-p", p.toFixed(3));
        list
          .querySelectorAll<HTMLElement>(".step-card")
          .forEach((card) =>
            card.classList.toggle("m-lit", card.getBoundingClientRect().top < reach),
          );
      });
      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        const box = el.getBoundingClientRect();
        if (box.bottom < 0 || box.top > window.innerHeight) return;
        const offset = box.top + box.height / 2 - window.innerHeight / 2;
        el.style.transform = `translate3d(0, ${(-offset * Number(el.dataset.parallax || 0.08)).toFixed(1)}px, 0)`;
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const card = (e.target as Element | null)?.closest<HTMLElement>("[data-spot]");
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - box.left}px`);
      card.style.setProperty("--my", `${e.clientY - box.top}px`);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      document.documentElement.classList.remove("m-on");
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("pointermove", onPointer);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // On every page: the fade, the hero words, the heading lines, the stagger and the counters.
  useEffect(() => {
    if (window.matchMedia(reducedQuery).matches) return;
    const main = document.getElementById("main-content");
    if (!main) return;
    const cleanups: Array<() => void> = [];

    if (!first.current) {
      main.removeAttribute("data-m-page");
      void main.offsetWidth;
      main.setAttribute("data-m-page", "");
    }
    first.current = false;

    const timer = window.setTimeout(() => {
      // Home swaps its own hero text, so only a single static page heading is split.
      const h1 = main.querySelector<HTMLElement>("h1");
      if (h1 && !h1.closest("[data-m-skip]")) splitWords(h1);

      // Cards that get the pointer light, and the images that drift slowly as the page scrolls.
      main
        .querySelectorAll(".bento > *, .step-card")
        .forEach((el) => el.setAttribute("data-spot", ""));
      main
        .querySelectorAll<HTMLElement>(".ph-image img")
        .forEach((el) => (el.dataset.parallax ??= "0.04"));

      main.querySelectorAll<HTMLElement>("h2").forEach((h) => {
        h.dataset.mLine = "";
        if (getComputedStyle(h).textAlign === "center") h.dataset.mCenter = "";
      });

      const groups = new Map<Element, HTMLElement[]>();
      main.querySelectorAll<HTMLElement>(".rv").forEach((el) => {
        const key = el.parentElement;
        if (key) groups.set(key, [...(groups.get(key) ?? []), el]);
      });
      groups.forEach((items) =>
        items.forEach((el, i) => el.style.setProperty("--rv-i", String(Math.min(i, 6)))),
      );

      const seen = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target as HTMLElement;
            seen.unobserve(el);
            if ("mLine" in el.dataset) el.dataset.mIn = "";
            if (el.matches(".snap-row, .dbar")) {
              el.dataset.mIn = "";
              const value = el.querySelector<HTMLElement>("b");
              if (value) countUp(value);
            }
          }),
        { threshold: 0.4 },
      );
      main.querySelectorAll<HTMLElement>("h2, .snap-row, .dbar").forEach((el) => seen.observe(el));

      main.querySelectorAll<HTMLElement>(".steps-grid").forEach((list) => {
        if (list.querySelectorAll(".step-card").length >= 3) list.dataset.mSteps = "";
      });
      window.dispatchEvent(new Event("scroll"));
      cleanups.push(() => seen.disconnect());

      // The stagger delay is only wanted while a card is appearing, so it never slows a hover later.
      const settle = new MutationObserver((records) =>
        records.forEach((r) => {
          const el = r.target as HTMLElement;
          if (el.classList.contains("in")) {
            window.setTimeout(() => el.style.removeProperty("--rv-i"), 1200);
          }
        }),
      );
      main
        .querySelectorAll(".rv")
        .forEach((el) => settle.observe(el, { attributes: true, attributeFilter: ["class"] }));
      cleanups.push(() => settle.disconnect());
    }, 60);

    return () => {
      window.clearTimeout(timer);
      cleanups.forEach((fn) => fn());
    };
  }, [pathname]);

  return (
    <div className="m-progress" aria-hidden="true">
      <div className="m-progress-bar" ref={bar} />
    </div>
  );
}
