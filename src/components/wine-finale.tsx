"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

type Props = {
  finaleRef: RefObject<HTMLElement | null>;
  surfaceRef: RefObject<HTMLDivElement | null>;
};

export function WineFinale({ finaleRef, surfaceRef }: Props) {
  const [imageError, setImageError] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const image = imageRef.current;
    if (!image?.complete || image.naturalWidth) return;
    const timer = window.setTimeout(() => setImageError(true), 0);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <footer id="finale" ref={finaleRef} className="finale" aria-label="The final pour">
      <div className="finale-stage">
        <div className="finale-glow" aria-hidden="true" />
        <div className="glass-image" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={imageRef} src="/images/glass.jpg" alt="" loading="lazy" onError={() => setImageError(true)} />
          <div ref={surfaceRef} className="wine-surface">
            <span className="ripple ripple-one" />
            <span className="ripple ripple-two" />
            <span className="droplet droplet-one" />
            <span className="droplet droplet-two" />
            <span className="droplet droplet-three" />
          </div>
          {imageError && <p className="glass-error" role="status">The temporary glass image could not be loaded.</p>}
        </div>
        <div className="finale-copy">
          <p className="eyebrow"><span className="small-rule" /> THE FINAL POUR</p>
          <h2>Every great wine begins<br />with <em>a single grape.</em></h2>
          <p>From our vineyard to your glass.</p>
          <span className="finale-disclaimer">A symbolic journey. Winery details are yet to be provided.</span>
        </div>
        <div className="finale-links">
          <a href="#shop">Explore our wines <span aria-hidden="true">↗</span></a>
          <span>Visit our winery <small>Coming soon</small></span>
          <span>Reserve a tasting <small>Coming soon</small></span>
          <span>Contact &amp; social <small>Coming soon</small></span>
        </div>
        <div className="finale-foot">
          <span>FROM VINE TO GLASS <i> / </i> AN EXPERIENCE IN PROGRESS</span>
          <a href="#accessibility">Accessibility</a>
          <span>Privacy &amp; legal information coming soon</span>
        </div>
      </div>
      <div id="accessibility" className="accessibility-note">
        <h2>Accessibility</h2>
        <p>This prototype supports keyboard navigation and your device&apos;s reduced-motion setting. The collection and contact details are not yet available.</p>
        <a href="#beginning">Return to the beginning ↑</a>
      </div>
    </footer>
  );
}
