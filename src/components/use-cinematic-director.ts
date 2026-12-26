"use client";

import { useEffect, useState, type RefObject } from "react";
import { clamp, finaleInView, sceneAt } from "@/lib/timeline";

type DataConnection = EventTarget & { saveData?: boolean };

export function useCinematicDirector(journeyRef: RefObject<HTMLElement | null>, finaleRef: RefObject<HTMLDivElement | null>) {
  const [progress, setProgress] = useState(0);
  const [journeyVisible, setJourneyVisible] = useState(true);
  const [finaleActive, setFinaleActive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [lowData, setLowData] = useState(false);
  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [laterChapter, setLaterChapter] = useState("shop");

  useEffect(() => {
    const journey = journeyRef.current;
    const finale = finaleRef.current;
    if (!journey || !finale) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: DataConnection }).connection;
    let frame = 0;
    let active = false;

    const measure = () => {
      frame = 0;
      const bounds = journey.getBoundingClientRect();
      const distance = journey.offsetHeight - window.innerHeight;
      setProgress(distance > 0 ? clamp(-bounds.top / distance) : 0);
      setJourneyVisible(bounds.bottom > 0 && bounds.top < window.innerHeight);
      for (const id of ["finale", "experience", "ritual", "taste", "shop"]) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= window.innerHeight * 0.5) {
          setLaterChapter(id);
          break;
        }
      }
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    const updateMotion = () => setReducedMotion(motion.matches);
    const updateVisibility = () => setPageVisible(document.visibilityState === "visible");
    const observer = new IntersectionObserver(([entry]) => {
      active = finaleInView(active, entry.intersectionRatio);
      setFinaleActive(active);
    }, { threshold: [0, 0.05, 0.5, 1] });

    observer.observe(finale);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    const initial = window.requestAnimationFrame(() => {
      updateMotion();
      updateVisibility();
      setLowData(Boolean(connection?.saveData));
      setReady(true);
      measure();
    });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
      window.cancelAnimationFrame(initial);
      window.cancelAnimationFrame(frame);
    };
  }, [journeyRef, finaleRef]);

  return {
    progress,
    scene: sceneAt(progress),
    journeyVisible,
    laterChapter,
    finaleActive,
    reducedMotion,
    lowData,
    paused,
    ready,
    mediaEnabled: ready && !reducedMotion && !lowData,
    motionEnabled: ready && !reducedMotion && !lowData && !paused && pageVisible,
    togglePause: () => setPaused((value) => !value),
    toggleLowData: () => setLowData((value) => !value),
  };
}
