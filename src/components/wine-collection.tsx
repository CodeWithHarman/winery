"use client";

import { useState } from "react";
import { wines } from "@/content/journey";

export function WineCollection() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section id="shop" className="collection" tabIndex={-1} aria-labelledby="collection-title">
      <div className="collection-intro">
        <p className="eyebrow"><span className="small-rule" /> 06 / THE COLLECTION</p>
        <div className="collection-heading">
          <h2 id="collection-title">An imagined<br /><em>collection.</em></h2>
          <p>Three expressions, one possibility.<br />An exhibition of what could be.</p>
        </div>
        <p className="demo-notice">FICTIONAL CONCEPTS / NOT AVAILABLE FOR SALE</p>
      </div>
      <div className="wine-gallery">
        {wines.map((wine) => (
          <article className={`wine-entry wine-${wine.colour}`} key={wine.id}>
            <button
              className="wine-select"
              type="button"
              aria-expanded={open === wine.id}
              aria-controls={`${wine.id}-details`}
              onClick={() => setOpen((current) => current === wine.id ? null : wine.id)}
            >
              <span className="wine-number">{wine.number} / 03</span>
              <span className="bottle-cutout" aria-hidden="true" />
              <span className="wine-label">
                <span className="wine-type">{wine.type}</span>
                <span className="wine-name">{wine.name}</span>
                <span className="wine-action">{open === wine.id ? "CLOSE THE STUDY −" : "EXPLORE THE STUDY +"}</span>
              </span>
            </button>
            <div className="wine-details" id={`${wine.id}-details`} hidden={open !== wine.id}>
              <p>{wine.note}</p>
              <span>Concept mood: {wine.mood}</span>
              <span>Vintage, origin, price &amp; availability: not provided.</span>
            </div>
          </article>
        ))}
      </div>
      <p className="gallery-hint">Scroll sideways to explore the collection.</p>
      <p className="gallery-caption">Illustrative empty-bottle imagery. Names and sensory language are fictional design studies, not product descriptions.</p>
    </section>
  );
}
