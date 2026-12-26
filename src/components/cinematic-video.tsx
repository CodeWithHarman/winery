"use client";

import { useEffect, useRef, useState } from "react";
import type { MediaStatus } from "@/lib/timeline";

type Props = {
  index: number;
  src: string;
  poster: string;
  opacity: number;
  layer: number;
  featured?: boolean;
  load: boolean;
  play: boolean;
  status: MediaStatus;
  onStatus: (index: number, status: MediaStatus) => void;
};

export function CinematicVideo({ index, src, poster, opacity, layer, featured, load, play, status, onStatus }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [blocked, setBlocked] = useState(false);
  const showPoster = load || opacity > 0;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!load) {
      video.pause();
      video.load();
      onStatus(index, "idle");
      return;
    }
    if (!play) {
      video.pause();
      return;
    }
    let cancelled = false;
    video.play().then(() => {
      if (!cancelled) setBlocked(false);
    }).catch(() => {
      if (!cancelled) setBlocked(true);
    });
    return () => {
      cancelled = true;
      video.pause();
    };
  }, [index, load, play, onStatus]);

  const resume = () => {
    videoRef.current?.play().then(() => setBlocked(false)).catch(() => setBlocked(true));
  };

  return (
    <>
      <div className="film-layer" style={{ opacity, zIndex: layer, backgroundImage: showPoster ? `url("${poster}")` : undefined }} aria-hidden="true">
        <video
          ref={videoRef}
          style={{ visibility: status === "ready" ? "visible" : "hidden" }}
          src={load ? src : undefined}
          poster={showPoster ? poster : undefined}
          muted
          playsInline
          loop
          preload="auto"
          onLoadedData={() => { if (load) onStatus(index, "ready"); }}
          onError={() => { if (load) onStatus(index, "failed"); }}
        />
      </div>
      {featured && blocked && status !== "failed" && load && play && (
        <button className="media-status media-retry" type="button" onClick={resume}>Play the film</button>
      )}
    </>
  );
}
