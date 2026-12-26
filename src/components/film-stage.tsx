"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CinematicVideo } from "@/components/cinematic-video";
import { chapters } from "@/content/journey";
import { cinematicTarget, compositionAlphas, easeComposition, sceneBlend, type MediaStatus } from "@/lib/timeline";

type Props = {
  progress: number;
  visible: boolean;
  mediaEnabled: boolean;
  motionEnabled: boolean;
  reducedMotion: boolean;
};

export function FilmStage({ progress, visible, mediaEnabled, motionEnabled, reducedMotion }: Props) {
  const [weights, setWeights] = useState(() => chapters.map((_, index) => Number(index === 0)));
  const weightsRef = useRef(chapters.map((_, index) => Number(index === 0)));
  const [statuses, setStatuses] = useState<MediaStatus[]>(() => chapters.map(() => "idle"));
  const onStatus = useCallback((index: number, status: MediaStatus) => {
    setStatuses((current) => {
      if (current[index] === status) return current;
      const next = [...current];
      next[index] = status;
      return next;
    });
  }, []);
  const { from, to } = sceneBlend(progress, chapters.length);
  const target = cinematicTarget(progress, statuses, mediaEnabled);
  const targetKey = target?.join(",") ?? "";
  const lastFrame = useRef(0);

  useEffect(() => {
    if (!targetKey) return;
    const destination = targetKey.split(",").map(Number);
    let frame = 0;
    if (!lastFrame.current) lastFrame.current = performance.now();
    const advance = (now: number) => {
      const next = reducedMotion || !visible
        ? destination
        : easeComposition(weightsRef.current, destination, Math.min(50, now - lastFrame.current));
      lastFrame.current = now;
      weightsRef.current = next;
      setWeights(next);
      if (next.some((weight, index) => weight !== destination[index])) {
        frame = requestAnimationFrame(advance);
      }
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [targetKey, reducedMotion, visible]);

  const alphas = compositionAlphas(weights);
  const copyIndex = weights.indexOf(Math.max(...weights));
  const failed = mediaEnabled && statuses[copyIndex] === "failed";

  return (
    <div className="stage">
      {chapters.map((item, index) => {
        const participating = weights[index] > 0;
        const requested = index === from || index === to;
        const nearby = index === from - 1;
        return (
          <CinematicVideo
            key={item.id}
            index={index}
            src={item.video}
            poster={item.poster}
            opacity={alphas[index]}
            layer={index}
            featured={index === copyIndex}
            load={mediaEnabled && visible && (participating || requested || nearby)}
            play={motionEnabled && visible && (participating || requested)}
            status={statuses[index]}
            onStatus={onStatus}
          />
        );
      })}
      <div className="film-shade" aria-hidden="true" />
      {chapters.map((item, index) => (
        <div key={item.id} id={reducedMotion ? item.id : undefined} className={`story-copy story-${index}${copyIndex === index ? " is-active" : ""}`} aria-hidden={!reducedMotion && copyIndex !== index}>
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
