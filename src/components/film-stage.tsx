"use client";

import { useCallback, useEffect, useState } from "react";
import { CinematicVideo } from "@/components/cinematic-video";
import { chapters } from "@/content/journey";
import { scenePresentation, type MediaStatus } from "@/lib/timeline";

type Props = {
  progress: number;
  visible: boolean;
  mediaEnabled: boolean;
  motionEnabled: boolean;
  reducedMotion: boolean;
};

export function FilmStage({ progress, visible, mediaEnabled, motionEnabled, reducedMotion }: Props) {
  const [held, setHeld] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [statuses, setStatuses] = useState<MediaStatus[]>(() => chapters.map(() => "idle"));
  const onStatus = useCallback((index: number, status: MediaStatus) => {
    setStatuses((current) => {
      if (current[index] === status) return current;
      const next = [...current];
      next[index] = status;
      return next;
    });
  }, []);
  const { from, to, current, overlap, copyIndex, promote, failed } = scenePresentation(progress, statuses, held, mediaEnabled);

  // Hold the last presented shot until the destination has a decoded frame or an explicit poster fallback.
  useEffect(() => {
    if (!promote) return;
    const frame = requestAnimationFrame(() => {
      setPrevious(held);
      setHeld(from);
    });
    return () => cancelAnimationFrame(frame);
  }, [from, held, promote]);

  useEffect(() => {
    if (previous === null) return;
    const timer = window.setTimeout(() => setPrevious(null), 300);
    return () => window.clearTimeout(timer);
  }, [previous]);

  return (
    <div className="stage">
      {chapters.map((item, index) => {
        const isCurrent = index === current;
        const isIncoming = index === to && to !== current && current === from;
        const isPrevious = index === previous && index !== current;
        const opacity = isCurrent || isPrevious ? 1 : isIncoming ? overlap : 0;
        return (
          <CinematicVideo
            key={item.id}
            index={index}
            src={item.video}
            poster={item.poster}
            opacity={opacity}
            layer={isIncoming ? 2 : isCurrent ? 1 : 0}
            load={mediaEnabled && visible && (index === current || index === previous || index === from || index === to)}
            play={motionEnabled && visible && (index === current || index === from || index === to)}
            status={statuses[index]}
            onStatus={onStatus}
          />
        );
      })}
      <div className="film-shade" aria-hidden="true" />
      {chapters.map((item, index) => (
        <div key={item.id} className={`story-copy story-${index}${copyIndex === index ? " is-active" : ""}`} aria-hidden={!reducedMotion && copyIndex !== index}>
          <p className="eyebrow"><span className="small-rule" /> {item.number} / {item.line}</p>
          {index === 0
            ? <h1>{item.title}<br /><em>{item.emphasis}</em></h1>
            : <h2>{item.title}<br /><em>{item.emphasis}</em></h2>}
          <p className="story-description">{item.description}</p>
        </div>
      ))}
      {failed && <p className="media-status" role="status">This film could not be loaded. A still image is shown instead.</p>}
      <div className="stage-bottom">
        <span>FROM VINE <i>TO</i> GLASS</span>
        <span className="scroll-cue"><span /> SCROLL TO EXPLORE</span>
        <span>EDITORIAL STOCK FOOTAGE / AN UNFINISHED STORY</span>
      </div>
    </div>
  );
}
