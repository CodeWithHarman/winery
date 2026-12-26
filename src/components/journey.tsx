"use client";

import { useRef, useState } from "react";
import { ExperienceFilm } from "@/components/experience-film";
import { FilmStage } from "@/components/film-stage";
import { useCinematicDirector } from "@/components/use-cinematic-director";
import { WineCollection, TastingChapter } from "@/components/wine-collection";
import { WineFinale } from "@/components/wine-finale";
import { chapters, laterChapters, wines, type Wine } from "@/content/journey";

export function Journey() {
  const [selected, setSelected] = useState<Wine>(wines[0]);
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
          <span key={item.id} id={director.reducedMotion ? undefined : item.id} className="chapter-anchor" style={{ top: `calc((100% - 100svh) * ${item.progress})` }} aria-hidden="true" />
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

      <WineCollection selected={selected} onSelect={setSelected} />
      <TastingChapter selected={selected} onSelect={setSelected} />

      <section id="ritual" className="ritual-chapter" aria-labelledby="ritual-title">
        <div className="ritual-image" aria-hidden="true" />
        <div className="ritual-copy">
          <p className="eyebrow"><span className="small-rule" /> 08 / THE RITUAL</p>
          <h2 id="ritual-title">Take your<br /><em>time.</em></h2>
          <ol className="ritual-steps">
            <li><strong>Look</strong><span>Hold the glass to the light and observe its colour.</span></li>
            <li><strong>Swirl</strong><span>Gently move the wine to release its aromas.</span></li>
            <li><strong>Savour</strong><span>Take a small sip and notice texture, balance and finish.</span></li>
          </ol>
        </div>
      </section>

      <section id="experience" className="experience-chapter" aria-labelledby="experience-title">
        <ExperienceFilm load={director.mediaEnabled} play={director.motionEnabled} />
        <div className="experience-copy">
          <p className="eyebrow"><span className="small-rule" /> 09 / EXPERIENCE THE WINERY</p>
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
