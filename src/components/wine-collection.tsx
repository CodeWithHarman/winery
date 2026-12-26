"use client";

import { useState } from "react";
import { wines, type Wine } from "@/content/journey";

export function WineCollection({ selected, onSelect }: { selected: Wine; onSelect: (wine: Wine) => void }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section id="shop" className="collection" tabIndex={-1} aria-labelledby="collection-title">
      <div className="collection-intro">
        <p className="eyebrow"><span className="small-rule" /> 06 / THE COLLECTION</p>
        <div className="collection-heading">
          <h2 id="collection-title">Three shades<br /><em>of wine.</em></h2>
          <p>Explore the character of red, white and rosé through three imagined bottle designs.</p>
        </div>
        <p className="demo-notice">Design studies · Not available for sale</p>
      </div>
      <div className="wine-gallery">
        {wines.map((wine) => (
          <article className={`wine-entry wine-${wine.colour}${selected.id === wine.id ? " is-selected" : ""}`} key={wine.id}>
            <button
              className="wine-select"
              type="button"
              aria-expanded={open === wine.id}
              aria-controls={`${wine.id}-details`}
              onClick={() => {
                onSelect(wine);
                setOpen(current => current === wine.id ? null : wine.id);
              }}
            >
              <span className="wine-type">{wine.type}</span>
              <span className="wine-display" aria-hidden="true">{wine.display}</span>
              <span className="bottle-cutout" aria-hidden="true" />
              <span className="wine-label">
                <span className="wine-name">{wine.name}</span>
                <span className="wine-action">{open === wine.id ? "Close study −" : "Explore study ↗"}</span>
              </span>
            </button>
            <div className="wine-detail-reveal" data-open={open === wine.id}>
              <div className="wine-details" id={`${wine.id}-details`} inert={open !== wine.id} aria-hidden={open !== wine.id}>
                <p>{wine.note}</p>
                <span>{wine.mood}</span>
                <a href="#taste" onClick={() => onSelect(wine)}>Explore the tasting experience ↗</a>
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="gallery-caption">Illustrative bottle imagery. Actual varieties, vintage, price and availability will be added when supplied.</p>
    </section>
  );
}

export function TastingChapter({ selected, onSelect }: { selected: Wine; onSelect: (wine: Wine) => void }) {
  return (
    <section id="taste" className={`taste-chapter tasting-${selected.colour}`} aria-labelledby="taste-title">
      <div className="taste-visual" aria-hidden="true">
        <div className="taste-orbit" />
        <span className="taste-word">{selected.display}</span>
        {wines.map(wine => <div key={wine.id} className={`taste-bottle wine-${wine.colour}${selected.id === wine.id ? " is-selected" : ""}`}><span className="bottle-cutout" /></div>)}
      </div>
      <div className="taste-copy">
        <p className="eyebrow"><span className="small-rule" /> 07 / BEYOND THE TASTE</p>
        <h2 id="taste-title">Read between<br /><em>the sips.</em></h2>
        <div className="tasting-controls" role="group" aria-label="Choose a wine design study">
          {wines.map(wine => <button key={wine.id} type="button" aria-pressed={wine.id === selected.id} onClick={() => onSelect(wine)}>{wine.display}</button>)}
        </div>
        <div className="tasting-notes" aria-live="polite">
          <p className="tasting-name">{selected.name} <span>{selected.mood}</span></p>
          <p>{selected.sensory}</p>
          <p className="tasting-caveat">General wine tasting guidance. No actual bottle tasting notes have been confirmed.</p>
        </div>
      </div>
    </section>
  );
}
