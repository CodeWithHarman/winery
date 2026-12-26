"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { worldShots } from "@/content/world";
import type { Wine } from "@/content/journey";
import { advanceWorld, finalePlaying, worldFrame } from "@/lib/world-timeline";
import { createWorldRenderer, type VideoSource } from "@/lib/world-renderer";

const stops = worldShots.map(shot => shot.at);
const last = worldShots.length - 1;
const mode = (index: number) => worldShots[index].treatment === "collection" ? 1 : worldShots[index].treatment === "finale" ? 2 : 0;
const colours: Record<Wine["colour"], readonly [number,number,number]> = {
  red: [.58,.09,.19],
  white: [.64,.50,.23],
  rose: [.66,.24,.35],
};

type Props = {
  worldRef: RefObject<HTMLDivElement | null>;
  colour: Wine["colour"];
  lowData: boolean;
  paused: boolean;
  onScene: (scene: number) => void;
};

export function ContinuousStage({ worldRef, colour, lowData, paused, onScene }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const controls = useRef({colour,lowData,paused,onScene});
  const [renderStatus,setRenderStatus] = useState<"loading"|"ready"|"fallback">("loading");
  useEffect(() => { controls.current = {colour,lowData,paused,onScene}; }, [colour,lowData,paused,onScene]);

  useEffect(() => {
    const canvas=canvasRef.current;
    const fallback=fallbackRef.current;
    const world=worldRef.current;
    if(!canvas || !fallback || !world) return;
    let renderer: ReturnType<typeof createWorldRenderer> | null = null;
    try { renderer = createWorldRenderer(canvas); } catch { /* A still-image fallback remains available. */ }
    let contextLost=false;
    let revealed=false;
    let raf=0, previous=performance.now(), ambient=0;
    let progress=0, active=-1, finaleActive=false, fallbackIndex=-1;
    const tint: [number,number,number]=[...colours[controls.current.colour]];
    const images=worldShots.map(shot => {
      const image=new Image();
      image.src=shot.poster;
      return image;
    });
    const videos=new Map<number, HTMLVideoElement>();
    const requestedPlayback=new WeakMap<HTMLVideoElement,boolean>();
    function release(index: number) {
      const video=videos.get(index);
      if(!video) return;
      video.pause();
      video.removeAttribute("src");
      video.load();
      videos.delete(index);
    }
    function getVideo(index: number) {
      const existing=videos.get(index);
      if(existing) return existing;
      const video=document.createElement("video");
      video.muted=true; video.defaultMuted=true; video.playsInline=true;
      video.preload="auto"; video.loop=index!==last;
      video.src=worldShots[index].video;
      video.load();
      videos.set(index,video);
      return video;
    }
    function playback(video: HTMLVideoElement, play: boolean) {
      if(requestedPlayback.get(video)===play) return;
      requestedPlayback.set(video,play);
      if(play) void video.play().catch(() => { /* poster remains available */ });
      else video.pause();
    }
    function source(index: number): VideoSource | null {
      const video=videos.get(index);
      if(video && video.readyState>=2 && !video.error) return video;
      const image=images[index];
      return image.complete && image.naturalWidth ? image : null;
    }
    const onLost=(event: Event) => {
      event.preventDefault();
      contextLost=true;
      setRenderStatus("fallback");
    };
    const onRestored=() => {
      try { renderer=createWorldRenderer(canvas);contextLost=false;revealed=false; } catch { contextLost=true; }
    };
    canvas.addEventListener("webglcontextlost",onLost);
    canvas.addEventListener("webglcontextrestored",onRestored);
    function tick(now: number) {
      if(!world || !fallback) return;
      const elapsed=now-previous;
      previous=now;
      const state=controls.current;
      const bounds=world.getBoundingClientRect();
      const distance=world.offsetHeight-window.innerHeight;
      const target=distance>0?Math.max(0,Math.min(1,-bounds.top/distance)):0;
      progress=state.paused?target:advanceWorld(progress,target,elapsed);
      const frame=worldFrame(progress,stops);
      const canRender=!!renderer && !contextLost;
      const canPlay=canRender && !state.lowData && !state.paused && document.visibilityState==="visible";
      if(canPlay) ambient+=Math.min(50,elapsed)/1000;
      // Keep only the active pair resident, including the next shot during its
      // hold interval. A rapid jump can still resolve immediately via posters.
      const wanted=new Set([frame.from,frame.to]);
      if(!state.lowData && canRender) {
        wanted.forEach(index=>getVideo(index));
        for(const index of videos.keys()) if(!wanted.has(index)) release(index);
        const shouldPlayFinale=finalePlaying(progress,finaleActive,0.975);
        const finalVideo=videos.get(last);
        if(finaleActive && !shouldPlayFinale && finalVideo) {
          finalVideo.pause();
          requestedPlayback.delete(finalVideo);
          if(finalVideo.readyState>=1) finalVideo.currentTime=0;
        }
        finaleActive=shouldPlayFinale;
        for(const [index,video] of videos) {
          const participating=index===frame.from || (index===frame.to && frame.mix>0.001);
          playback(video,canPlay && participating && (index!==last || finaleActive));
        }
      } else {
        for(const index of videos.keys()) release(index);
        finaleActive=false;
      }
      const targetTint=colours[state.colour];
      for(let i=0;i<3;i++) tint[i]+=(targetTint[i]-tint[i])*(state.paused?1:1-Math.exp(-Math.min(50,elapsed)/180));
      const from=source(frame.from);
      const to=source(frame.to);
      if(canRender && from) {
        try {
          renderer!.draw(from,to,frame.mix*(to?1:0),ambient,mode(frame.from),mode(frame.to),frame.from%3,tint);
          if(!revealed) { revealed=true;setRenderStatus("ready"); }
        } catch { contextLost=true;setRenderStatus("fallback"); }
      } else if(!canRender && !revealed) { revealed=true;setRenderStatus("fallback"); }
      if(fallbackIndex!==frame.active) {
        fallbackIndex=frame.active;
        fallback.style.backgroundImage='url("'+worldShots[frame.active].poster+'")';
        fallback.dataset.mode=worldShots[frame.active].treatment;
      }
      if(active!==frame.active) { active=frame.active;state.onScene(active); }
      world.style.setProperty("--world-progress",progress.toFixed(5));
      world.style.setProperty("--copy-alpha",frame.copy.toFixed(4));
      world.style.setProperty("--copy-offset",((1-frame.copy)*(frame.mix<.5?-18:18)).toFixed(2)+"px");
      raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost",onLost);
      canvas.removeEventListener("webglcontextrestored",onRestored);
      for(const index of videos.keys()) release(index);
      renderer?.dispose();
    };
  }, [worldRef]);

  return (
    <div className="world-media" aria-hidden="true" data-renderer={renderStatus}>
      <div className="world-fallback" ref={fallbackRef} />
      <canvas ref={canvasRef} className="world-canvas" />
    </div>
  );
}
