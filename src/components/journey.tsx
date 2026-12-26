"use client";

import { useRef } from "react";
import { FilmStage } from "@/components/film-stage";
import { useCinematicDirector } from "@/components/use-cinematic-director";
import { WineCollection } from "@/components/wine-collection";
import { WineFinale } from "@/components/wine-finale";
import { chapters, laterChapters } from "@/content/journey";

export function Journey() {
  const journeyRef = useRef<HTMLElement>(null);
  const finaleRef = useRef<HTMLDivElement>(null);
  const director = useCinematicDirector(journeyRef, finaleRef);
  const currentId = director.journeyVisible ? chapters[director.scene].id : director.laterChapter;

  return (
    <main>
      <a className="skip-link" href="#shop">Skip to collection</a>
      <header className="masthead">
        <a className="wordmark" href="#beginning" aria-label="From Vine to Glass, beginning">
          <span>V</span><span className="wordmark-line" /><span>G</span>
        </a>
        <span className="masthead-title">An exploration in wine</span>
        <div className="masthead-actions">
          <button type="button" onClick={director.togglePause} disabled={!director.ready || director.reducedMotion || director.lowData} aria-pressed={director.paused}>
            {director.paused ? "Resume motion" : "Pause motion"}
          </button>
          <button type="button" onClick={director.toggleLowData} disabled={!director.ready} aria-pressed={director.lowData}>
            {director.lowData ? "Use more data" : "Use less data"}
          </button>
          <a className="shop-link" href="#shop">The collection <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <section ref={journeyRef} className="journey" aria-label="From vine to glass, a film in progress">
        {chapters.map((item) => (
          <span key={item.id} id={item.id} className="chapter-anchor" style={{ top: `calc((100% - 100svh) * ${item.progress})` }} aria-hidden="true" />
        ))}
        <FilmStage progress={director.progress} visible={director.journeyVisible} mediaEnabled={director.mediaEnabled} motionEnabled={director.motionEnabled} reducedMotion={director.reducedMotion} />
      </section>

      <nav className="chapter-nav" aria-label="Journey chapters">
        <span className="nav-heading">THE JOURNEY</span>
        <ol>
          {[...chapters, ...laterChapters].map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`} aria-label={`${item.number} ${item.label}`} aria-current={currentId === item.id ? "location" : undefined}>
                <span className="chapter-number">{item.number}</span><span className="chapter-tick" /><span className="chapter-name">{item.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <WineCollection />

      <section id="taste" className="taste-chapter" aria-labelledby="taste-title">
        <div className="taste-orbit" aria-hidden="true"><span>◎</span></div>
        <div className="taste-copy">
          <p className="eyebrow"><span className="small-rule" /> 07 / BEYOND THE TASTE</p>
          <h2 id="taste-title">More than<br /><em>a flavour.</em></h2>
          <p>Colour. Texture. Memory. A conceptual exploration of the senses, not tasting notes for a real wine.</p>
          <div className="sensory-words"><span>01 / COLOUR</span><span>02 / TEXTURE</span><span>03 / MEMORY</span></div>
        </div>
      </section>

      <section id="experience" className="experience-chapter" aria-labelledby="experience-title">
        <div className="experience-image" aria-hidden="true" />
        <div className="experience-copy">
          <p className="eyebrow"><span className="small-rule" /> 08 / EXPERIENCE THE WINERY</p>
          <h2 id="experience-title">A place for<br /><em>the story.</em></h2>
          <p>Imagine stepping into the landscape behind the glass. The details of a future winery experience have yet to be defined.</p>
          <span className="experience-note">AN INVITATION TO IMAGINE / NO VISITS OR RESERVATIONS ARE AVAILABLE</span>
          <a className="return-link" href="#finale">Continue to the final drop <span aria-hidden="true">↗</span></a>
        </div>
      </section>
      <WineFinale finaleRef={finaleRef} active={director.finaleActive} load={director.mediaEnabled} play={director.motionEnabled} />
    </main>
  );
}
