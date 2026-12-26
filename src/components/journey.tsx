"use client";

import { useEffect, useRef, useState } from "react";
import { WineFinale } from "@/components/wine-finale";
import { chapters } from "@/content/journey";
import { grapeFrame } from "@/lib/grape-timeline";
import { between, clamp, frameAt } from "@/lib/timeline";

type Point = { x: number; y: number };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function Journey() {
  const journeyRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const grapeRef = useRef<HTMLDivElement>(null);
  const finaleRef = useRef<HTMLElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const [spriteError, setSpriteError] = useState(false);
  const [inCollection, setInCollection] = useState(false);

  useEffect(() => {
    const journey = journeyRef.current;
    const stage = stageRef.current;
    const grape = grapeRef.current;
    const finale = finaleRef.current;
    const surface = surfaceRef.current;
    const photo = stage?.querySelector<HTMLElement>(".grapes");
    const sprite = grape?.querySelector<HTMLImageElement>("img");
    const probe = stage?.querySelector<HTMLImageElement>(".image-probe");
    if (!journey || !stage || !grape || !finale || !surface || !photo || !sprite || !probe) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0;
    let lastChapter = -1;
    let lastInCollection = false;
    let pointer: Point | null = null;
    let current: Point | null = null;
    let previousTime = 0;
    let spriteChecked = false;
    let probeChecked = false;

    const obstacles = () => Array.from(document.querySelectorAll<HTMLElement>(
      ".opening-copy, .vine-copy, .vineyard-copy, .masthead, .chapter-nav, .collection-content > div, .finale-copy h2, .finale-copy > p, .finale-disclaimer, .finale-links",
    ))
      .filter((element) => {
        const style = window.getComputedStyle(element);
        return style.visibility !== "hidden" && style.display !== "none" && Number(style.opacity) > 0.1;
      })
      .map((element) => element.getBoundingClientRect())
      .filter((rect) => rect.bottom > 0 && rect.top < window.innerHeight);
    const overlaps = (point: Point, radius: number, rect: DOMRect) =>
      point.x + radius > rect.left && point.x - radius < rect.right &&
      point.y + radius > rect.top && point.y - radius < rect.bottom;
    const safeTarget = (point: Point, size: number, rects: DOMRect[]): Point => {
      const margin = size / 2 + 16;
      const candidates = [
        { x: point.x + 95, y: point.y + 75 },
        { x: point.x - 95, y: point.y + 75 },
        { x: point.x + 95, y: point.y - 75 },
        { x: point.x - 95, y: point.y - 75 },
        { x: window.innerWidth * 0.83, y: window.innerHeight * 0.65 },
      ].map((candidate) => ({
        x: clamp(candidate.x, margin, Math.max(margin, window.innerWidth - margin)),
        y: clamp(candidate.y, margin, Math.max(margin, window.innerHeight - margin)),
      }));
      return candidates.find((candidate) => rects.every((rect) => !overlaps(candidate, margin, rect))) ?? candidates[0];
    };

    const render = (time: number) => {
      frame = 0;
      if (!spriteChecked && sprite.complete) {
        spriteChecked = true;
        if (!sprite.naturalWidth) setSpriteError(true);
      }
      if (!probeChecked && probe.complete) {
        probeChecked = true;
        if (probe.naturalWidth) setImageReady(true);
        else setImageError(true);
      }
      const distance = journey.offsetHeight - window.innerHeight;
      const bounds = journey.getBoundingClientRect();
      const progress = distance > 0
        ? clamp(-bounds.top / distance)
        : 0;
      const values = frameAt(progress);
      for (const [key, value] of Object.entries(values)) {
        stage.style.setProperty(`--${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`, String(value));
      }

      const finaleBounds = finale.getBoundingClientRect();
      const finaleDistance = finale.offsetHeight - window.innerHeight - (finale.querySelector<HTMLElement>(".accessibility-note")?.offsetHeight ?? 0);
      const finaleProgress = finaleDistance > 0 ? clamp(-finaleBounds.top / finaleDistance) : 0;
      const animation = grapeFrame(progress, finaleProgress);
      const surfaceBounds = surface.getBoundingClientRect();
      const surfacePoint = { x: surfaceBounds.left + surfaceBounds.width / 2, y: surfaceBounds.top + surfaceBounds.height / 2 };
      const photoBounds = photo.getBoundingClientRect();
      const cover = Math.max(photo.offsetWidth / 1920, photo.offsetHeight / 1280);
      const backgroundY = window.innerWidth <= 700 ? 0.45 : 0.4;
      const sourceX = (photo.offsetWidth - 1920 * cover) * 0.5 + 936 * cover;
      const sourceY = (photo.offsetHeight - 1280 * cover) * backgroundY + 570 * cover;
      const attached = {
        x: photoBounds.left + sourceX * values.grapeScale,
        y: photoBounds.top + sourceY * values.grapeScale,
      };
      const attachedSize = 140 * cover * values.grapeScale;
      const companionSize = clamp(window.innerWidth * 0.052, 38, 68);
      const mobilePoint = {
        x: window.innerWidth * (0.75 + 0.06 * Math.sin(progress * Math.PI * 2)),
        y: window.innerHeight * (0.57 + 0.08 * Math.sin(progress * Math.PI)),
      };
      const rects = obstacles();
      const follow = safeTarget(finePointer.matches && pointer ? pointer : mobilePoint, companionSize, rects);
      const falling = {
        x: mix(attached.x, follow.x, animation.detach),
        y: mix(attached.y, follow.y, animation.detach * animation.detach),
      };
      const suspended = { x: surfacePoint.x, y: surfacePoint.y - clamp(window.innerHeight * 0.18, 90, 160) };
      const size = Math.min(
        mix(mix(attachedSize, companionSize, animation.detach), clamp(surfaceBounds.width * 0.18, 20, 32), animation.approach),
        Math.min(window.innerWidth, window.innerHeight) * 0.85,
      );
      let target = {
        x: mix(falling.x, suspended.x, animation.approach),
        y: mix(falling.y, suspended.y, animation.approach),
      };
      target = {
        x: target.x,
        y: mix(target.y, surfacePoint.y - size / 2, animation.drop) + animation.submerge * size * 0.85,
      };
      const margin = Math.min(size * 0.58 + 4, window.innerWidth / 2, window.innerHeight / 2);
      target.x = clamp(target.x, margin, window.innerWidth - margin);
      target.y = clamp(target.y, margin, window.innerHeight - margin);
      if (!current) current = { ...target };
      const dt = previousTime ? Math.min((time - previousTime) / 1000, 0.12) : 0.016;
      previousTime = time;
      const damping = 1 - Math.exp(-dt * 9);
      const oldX = current.x;
      if (animation.state === "ATTACHED") {
        current = { ...target };
      } else {
        current.x = mix(current.x, target.x, damping);
        current.y = mix(current.y, target.y, damping);
      }
      current.x = clamp(current.x, margin, window.innerWidth - margin);
      current.y = clamp(current.y, margin, window.innerHeight - margin);
      const rotation = clamp((current.x - oldX) * 2, -16, 16);
      const submerged = finaleProgress >= 0.38
        ? clamp((current.y + size / 2 - surfacePoint.y) / size)
        : 0;
      const atSurface = Math.abs(current.x - surfacePoint.x) < size && current.y + size / 2 >= surfacePoint.y - 10;
      const position = current;
      const obscuresContent = rects.some((rect) => overlaps(position, size / 2, rect));
      grape.style.transform = `translate3d(${current.x - size / 2}px, ${current.y - size / 2}px, 0) rotate(${rotation}deg)`;
      grape.style.width = `${size}px`;
      grape.style.height = `${size}px`;
      grape.style.opacity = String(motion.matches ? 0 : animation.appear * (1 - submerged * 0.55) * (obscuresContent ? 0.16 : 1));
      grape.style.clipPath = `inset(0 0 ${submerged * 100}% 0)`;
      grape.style.filter = `brightness(${mix(0.42, 0.9, animation.detach)}) saturate(.72)`;
      grape.dataset.state = animation.state;
      surface.style.setProperty("--splash", String(motion.matches || !atSurface ? 0 : animation.splash));
      surface.style.setProperty("--ripple", String(animation.ripple));
      finale.style.setProperty("--finale-reveal", String(between(finaleProgress, 0.72, 0.94)));

      const nextChapter = progress >= 0.72 ? 2 : progress >= 0.28 ? 1 : 0;
      if (nextChapter !== lastChapter) {
        lastChapter = nextChapter;
        setChapter(nextChapter);
      }
      const nextInCollection = bounds.bottom <= window.innerHeight * 0.4;
      if (nextInCollection !== lastInCollection) {
        lastInCollection = nextInCollection;
        setInCollection(nextInCollection);
      }
      if (!motion.matches && Math.hypot(current.x - target.x, current.y - target.y) > 0.15) {
        frame = window.requestAnimationFrame(render);
      } else {
        previousTime = 0;
      }
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(render);
    };
    const resize = () => {
      if (frame) window.cancelAnimationFrame(frame);
      render(window.performance.now());
    };
    const move = (event: PointerEvent) => {
      if (motion.matches || event.pointerType !== "mouse") return;
      pointer = { x: event.clientX, y: event.clientY };
      stage.style.setProperty("--pointer-x", `${(event.clientX / window.innerWidth - 0.5) * 12}px`);
      stage.style.setProperty("--pointer-y", `${(event.clientY / window.innerHeight - 0.5) * 12}px`);
      schedule();
    };
    const resetPointer = () => {
      stage.style.setProperty("--pointer-x", "0px");
      stage.style.setProperty("--pointer-y", "0px");
      pointer = null;
      schedule();
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", resetPointer);
    motion.addEventListener("change", resetPointer);
    finePointer.addEventListener("change", resetPointer);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", resetPointer);
      motion.removeEventListener("change", resetPointer);
      finePointer.removeEventListener("change", resetPointer);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <main className={inCollection ? "in-collection" : undefined}>
      <a className="skip-link" href="#shop">Skip to collection</a>
      <div ref={grapeRef} className="persistent-grape" aria-hidden="true" data-state="ATTACHED">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/grape-cutout.png" alt="" onError={() => setSpriteError(true)} />
      </div>
      <header className="masthead">
        <a className="wordmark" href="#beginning" aria-label="From Vine to Glass, beginning">
          <span>V</span><span className="wordmark-line" /><span>G</span>
        </a>
        <span className="masthead-title">An exploration in wine</span>
        <a className="shop-link" href="#shop">The collection <span aria-hidden="true">↗</span></a>
      </header>

      <section ref={journeyRef} className="journey" aria-label="From vine to glass, an opening journey">
        {chapters.map((item) => (
          <span
            key={item.id}
            id={item.id}
            className="chapter-anchor"
            style={{ top: `calc((100% - 100svh) * ${item.progress})` }}
            aria-hidden="true"
          />
        ))}
        <div ref={stageRef} className="stage">
          <div className="landscape image-layer" aria-hidden="true" />
          <div className="grapes image-layer" aria-hidden="true" />
          <div className="shade" aria-hidden="true" />
          <div className="grain" aria-hidden="true" />

          <div className={`loading-veil${imageReady || imageError ? " is-loaded" : ""}`} aria-hidden="true">
            <span>FROM VINE TO GLASS</span><span className="loading-rule" />
          </div>

          <div className="opening-copy">
            <p className="eyebrow"><span className="small-rule" /> A story in the making</p>
            <h1>Every great wine<br />begins with <em>something small.</em></h1>
          </div>
          <div className="vine-copy">
            <p className="eyebrow">01 / The beginning</p>
            <p>One becomes<br /><em>many.</em></p>
          </div>
          <div className="vineyard-copy">
            <p className="eyebrow">02 / Into the vineyard</p>
            <p>It starts<br />with <em>the land.</em></p>
            <span>A PLACEHOLDER FOR A STORY YET TO BE TOLD</span>
          </div>

          <div className="stage-bottom" aria-hidden="true">
            <span>FROM VINE <i>TO</i> GLASS</span>
            <span className="scroll-cue"><span /> SCROLL TO EXPLORE</span>
            <span>AN UNFINISHED STORY &nbsp; / &nbsp; 01—03</span>
          </div>
          {(imageError || spriteError) && <p className="asset-error" role="status">Some temporary imagery could not be loaded. The story remains available.</p>}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="image-probe" src="/images/grapes-alt.jpg" alt="" onLoad={() => setImageReady(true)} onError={() => setImageError(true)} />
        </div>
      </section>

      <nav className="chapter-nav" aria-label="Journey chapters">
        <span className="nav-heading">THE JOURNEY</span>
        <ol>
          {chapters.map((item, index) => (
            <li key={item.id}>
              <a href={`#${item.id}`} aria-label={`${item.number} ${item.label}`} aria-current={chapter === index ? "location" : undefined}>
                <span className="chapter-number">{item.number}</span>
                <span className="chapter-tick" />
                <span className="chapter-name">{item.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <section id="shop" className="collection" tabIndex={-1}>
        <p className="eyebrow"><span className="small-rule" /> THE NEXT CHAPTER</p>
        <div className="collection-content">
          <div>
            <h2>Good things<br /><em>take time.</em></h2>
            <p className="collection-note">Our collection is not available in this prototype. The story is just beginning.</p>
            <a className="return-link" href="#beginning">Return to the beginning <span aria-hidden="true">↗</span></a>
          </div>
          <span className="collection-mark" aria-hidden="true">V<span> / </span>G</span>
        </div>
        <div className="collection-foot">
          <span>FROM VINE TO GLASS</span>
          <a href="#finale">Continue to the final pour ↓</a>
        </div>
      </section>
      <WineFinale finaleRef={finaleRef} surfaceRef={surfaceRef} />
    </main>
  );
}
