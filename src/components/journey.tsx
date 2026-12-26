"use client";

import { useEffect, useRef, useState } from "react";
import { ContinuousStage } from "@/components/continuous-stage";
import { worldShots, bottleImages } from "@/content/world";
import { wines, type Wine } from "@/content/journey";

const collection = worldShots.findIndex(shot => shot.id === "shop");
const finale = worldShots.length - 1;

function WineExhibition({ selected,onSelect,staticMode=false }: {selected:Wine;onSelect:(wine:Wine)=>void;staticMode?:boolean}) {
  return (
    <div className={`world-exhibition${staticMode?" still-exhibition":""}`} data-wine={selected.colour}>
      <div className="exhibition-art" aria-hidden="true">
        <span className="exhibition-word">{selected.display}</span>
        <div className="exhibition-halo" />
        {wines.map(wine=>(
          <div key={wine.id} className={`exhibition-bottle bottle-${wine.colour}${wine.id===selected.id?" selected":""}`} style={{backgroundImage:`url("${bottleImages[wine.colour]}")`}} />
        ))}
      </div>
      <div className="exhibition-copy">
        <p className="world-kicker">The collection</p>
        <h2>{selected.name}<span>{selected.type}</span></h2>
        <p className="wine-story" key={selected.id}>{selected.note} {selected.sensory}</p>
        <div className="wine-switcher" role="group" aria-label="Choose a wine style">
          {wines.map(wine=>(
            <button key={wine.id} type="button" aria-pressed={wine.id===selected.id} onClick={()=>onSelect(wine)}><span className={`wine-dot dot-${wine.colour}`} />{wine.display}</button>
          ))}
        </div>
        <p className="concept-note">Illustrative collection · actual wines and prices pending.</p>
      </div>
    </div>
  );
}

function StaticJourney({selected,onSelect}:{selected:Wine;onSelect:(wine:Wine)=>void}) {
  return (
    <div className="static-world">
      {worldShots.map((shot,index)=>(
        <article id={shot.id} key={shot.id} className="static-beat" style={{backgroundImage:`linear-gradient(90deg,#0e0a0be8,#0e0a0b77),url("${shot.poster}")`}}>
          {index===collection ? <WineExhibition selected={selected} onSelect={onSelect} staticMode /> :
            <>{index===0?<h1>{shot.title} <em>{shot.emphasis}</em></h1>:<h2>{shot.title} <em>{shot.emphasis}</em></h2>}<p>{shot.description}</p>
              {index===finale && <p className="concept-note">The grape-impact finale is awaiting production.</p>}</>}
        </article>
      ))}
    </div>
  );
}

export function Journey() {
  const worldRef=useRef<HTMLDivElement>(null);
  const [scene,setScene]=useState(0);
  const [selected,setSelected]=useState<Wine>(wines[0]);
  const [paused,setPaused]=useState(false);
  const [lowData,setLowData]=useState(false);
  const [reduced,setReduced]=useState(true);
  const [ready,setReady]=useState(false);
  const [reading,setReading]=useState(false);
  const [info,setInfo]=useState(false);
  useEffect(()=>{
    const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
    const update=()=>setReduced(preference.matches);
    const frame=requestAnimationFrame(()=>{
      update();
      setLowData(Boolean((navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData));
      setReady(true);
    });
    preference.addEventListener("change",update);
    return ()=>{cancelAnimationFrame(frame);preference.removeEventListener("change",update);};
  },[]);
  const staticMode=reduced || reading;
  // Restore deep links when swapping execution modes after hydration.
  useEffect(()=>{
    if(!ready || !window.location.hash) return;
    const id=window.location.hash.slice(1);
    const frame=requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({behavior:"instant"}));
    return ()=>cancelAnimationFrame(frame);
  },[ready,staticMode]);
  const shot=worldShots[scene];
  return (
    <main className="winery-world">
      <a href="#shop" className="world-skip">Skip to collection</a>
      <header className="world-header">
        <a href="#beginning" className="world-logo" aria-label="From Vine to Glass home"><span>V</span><i/><span>G</span></a>
        <nav aria-label="Main navigation" className="world-menu">
          <a href="#beginning">The story</a><a href="#shop">The wines</a><a href="#finale">The final drop</a>
        </nav>
        <div className="world-settings">
          <button type="button" onClick={()=>setInfo(value=>!value)} aria-expanded={info} aria-controls="world-options">Experience <span aria-hidden="true">+</span></button>
          {info && <div id="world-options" className="world-options">
            <button type="button" disabled={reduced||reading} onClick={()=>setPaused(v=>!v)} aria-pressed={paused}>{paused?"Resume motion":"Pause motion"}</button>
            <button type="button" disabled={reduced||reading} onClick={()=>setLowData(v=>!v)} aria-pressed={lowData}>{lowData?"Enable cinematic video":"Use less data"}</button>
            <button type="button" disabled={reduced} onClick={()=>setReading(v=>!v)} aria-pressed={reading}>{reading?"Return to film":"Read the story"}</button>
            <p>Illustrative footage and wine design studies. Winery identity, tours and reservations are awaiting verified details.</p><p>For tasting, observe the colour, swirl gently to release aromas and notice texture, balance and finish.</p>
          </div>}
        </div>
      </header>
      {staticMode ? <StaticJourney selected={selected} onSelect={setSelected}/> :
        <div className="world-scroll" ref={worldRef} data-scene={shot.id}>
          <div className="world-anchors" aria-hidden="true">
            {worldShots.map(item=><span id={item.id} key={item.id} style={{top:`calc((100% - 100svh) * ${item.at})`}}/>)}
          </div>
          <div className="world-stage">
            <ContinuousStage worldRef={worldRef} colour={selected.colour} lowData={lowData} paused={paused} onScene={setScene}/>
            <div className="world-grade" aria-hidden="true"/>
            {scene===collection ? <WineExhibition selected={selected} onSelect={setSelected}/> :
              <div className={`world-story world-story-${shot.id}`}>
                <p className="world-kicker">{scene===0?"From vine to glass":scene===finale?"The final drop":""}</p>
                {scene===0?<h1>{shot.title}<br/><em>{shot.emphasis}</em></h1>:<h2>{shot.title}<br/><em>{shot.emphasis}</em></h2>}
                <p className="world-description">{shot.description}</p>
                {scene===finale && <div className="world-finale-links"><a href="#shop">Explore the wines ↗</a><a href="#beginning">Begin again ↑</a><p className="concept-note">Temporary pour footage. Grape-impact splash pending.</p></div>}
              </div>}
            <div className="world-bottom">
              <span className="world-bottom-brand">Vine to glass</span>
              <div className="world-progress" role="presentation"><span/></div>
              <span className="world-scroll-label">{scene===finale?"The end":"Scroll to discover"}</span>
            </div>
          </div>
        </div>}
      {!ready && <span className="visually-hidden">Preparing cinematic experience</span>}
    </main>
  );
}
